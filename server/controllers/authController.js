import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import userModel from "../models/userModel.js";
import transporter from "../config/nodeMailer.js";

export const register = async (req, res) => {
  const { name, email, password, role, specialization, licenseNumber } = req.body;

  if (!name || !email || !password) {
    return res.json({
      success: false,
      message: "Missing Details",
    });
  }

  // Validate doctor-specific fields
  if (role === 'doctor') {
    if (!specialization || !licenseNumber) {
      return res.json({
        success: false,
        message: "Specialization and license number are required for doctors",
      });
    }
  }

  try {
    const existingUser = await userModel.findOne({ email });

    if (existingUser) {
      return res.json({
        success: false,
        message: "User already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const userData = {
      name,
      email,
      password: hashedPassword,
      role: role || 'user'
    };

    // Add doctor-specific fields
    if (role === 'doctor') {
      userData.specialization = specialization;
      userData.licenseNumber = licenseNumber;
    }

    // Auto-verify all account types for better user experience
    // Admin approval is the main security gate for doctors
    userData.isAccountVerified = true;

    const user = new userModel(userData);
    await user.save();

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "30d", // Extended to 30 days for localStorage persistence
    });

    // Set cookie for backward compatibility
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    });

    const roleText = role === 'doctor' ?
      'Your doctor account has been created and is pending approval.' :
      'Your account has been created successfully.';

    const mailOptions = {
      from: process.env.SENDER_EMAIL,
      to: email,
      subject: "Welcome to BTD",
      text: `Welcome to BTD (Brain Tumor Detection) - AI-powered brain tumor analysis platform. ${roleText} Your account email: ${email}`,
    };

    await transporter.sendMail(mailOptions);

    return res.json({
      success: true,
      token, // Return token in response for localStorage storage
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isAccountVerified: user.isAccountVerified,
        isApproved: user.isApproved
      },
      message: role === 'doctor' ?
        'Doctor account created. Pending admin approval.' :
        'Account created successfully.'
    });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.json({
      success: false,
      message: "Email and password are required",
    });
  }

  try {
    const user = await userModel.findOne({ email });

    if (!user) {
      return res.json({ success: false, message: "Invalid email" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.json({ success: false, message: "Invalid password" });
    }

    // Check if doctor account is approved
    if (user.role === 'doctor' && !user.isApproved) {
      return res.json({
        success: false,
        message: "Doctor account pending approval. Please contact admin."
      });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "30d", // Extended to 30 days for localStorage persistence
    });

    // Set cookie for backward compatibility
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    });

    return res.json({
      success: true,
      token, // Return token in response for localStorage storage
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isAccountVerified: user.isAccountVerified,
        isApproved: user.isApproved
      }
    });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const logout = async (req, res) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
    });

    return res.json({ success: true, message: "Logged Out" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const sendVerifyOtp = async (req, res) => {
  try {
    const { userId } = req.body;

    const user = await userModel.findById(userId);

    if (user.isAccountVerified) {
      return res.json({
        success: false,
        message: "Account Already Verified",
      });
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));

    user.verifyOtp = otp;
    user.verifyOtpExpireAt = Date.now() + 24 * 60 * 60 * 1000;

    await user.save();

    const mailOptions = {
      from: process.env.SENDER_EMAIL,
      to: user.email,
      subject: "Account Verification OTP",
      text: `Your OTP is ${otp}. Verify your account using this OTP.`,
    };

    await transporter.sendMail(mailOptions);

    return res.json({
      success: true,
      message: "Verified OTP has been email.",
    });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const verifyEmail = async (req, res) => {
  const { userId, otp } = req.body;

  if (!otp || !userId) {
    res.json({ success: false, message: "Missing Details" });
  }

  try {
    const user = await userModel.findById(userId);

    if (!user) {
      return res.json({
        success: false,
        message: "User Not Found",
      });
    }

    if (user.verifyOtp === "" || user.verifyOtp !== otp) {
      return res.json({
        success: false,
        message: "Invalid OTP",
      });
    }

    if (user.verifyOtpExpireAt < Date.now()) {
      return res.json({
        success: false,
        message: "OTP Expired",
      });
    }

    user.isAccountVerified = true;
    user.verifyOtp = "";
    user.verifyOtpExpireAt = 0;

    await user.save();

    return res.json({
      success: true,
      message: "Email Verified sucessfully",
    });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// Check the user is authenticated
export const isAuthenticated = async (req, res) => {
  try {
    res.json({
      success: true,
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        isAccountVerified: req.user.isAccountVerified,
        isApproved: req.user.isApproved
      }
    });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

//Send Password Reset Otp
export const sendResetOtp = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.json({ success: false, message: "Email is required" });
  }

  try {
    const user = await userModel.findOne({ email });

    if (!user) {
      return res.json({ success: false, message: "User not Found" });
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));

    user.resetOtp = otp;
    user.resetOtpExpireAt = Date.now() + 15 * 60 * 1000;

    await user.save();

    const mailOptions = {
      from: process.env.SENDER_EMAIL,
      to: user.email,
      subject: "Password Reset OTP",
      text: `Your OTP for reseting your password is ${otp}. Use this OTP to proceed with reseting your password.`,
    };

    await transporter.sendMail(mailOptions);

    return res.json({
      success: true,
      message: "OTP has sent to your email.",
    });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};


//Reset User Password
export const resetPassword = async (req, res)=>{
  const {email, otp, newPassword} = req.body;

  if(!email || !otp || !newPassword){
    return res.json({ success: false, message: "Email, OTP, and new password are required" });
  }

  try {

    const user = await userModel.findOne({email});
    if (!user) {
      return res.json({ success: false, message: "User not Found" });
    }

    if(user.resetOtp === "" || user.resetOtp !== otp){
      return res.json({ success: false, message: "Invalid OTP" });
    
    }

    if(user.resetOtpExpireAt < Date.now()){
      return res.json({ success: false, message: "OTP Expired"});
    }
    
    const hashedPassword = await bcrypt.hash(newPassword,10);

    user.password = hashedPassword;
    user.resetOtp = '';
    user.resetOtpExpireAt = 0;

    await user.save();

    return res.json({
      success: true,
      message: 'Password has been reset.'
    })




  } catch (error) {
    res.json({ success: false, message: error.message });
    
  }
}