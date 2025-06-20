import jwt from "jsonwebtoken";
import userModel from "../models/userModel.js";

const userAuth = async (req, res, next) => {
    // Try to get token from Authorization header first, then fallback to cookies
    let token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      token = req.cookies?.token;
    }

    if (!token) {
      return res.json({
        success: false,
        message: "Not Authorized. Login Again",
      });
    }

    try {
      const tokenDecode = jwt.verify(token, process.env.JWT_SECRET);

      if (tokenDecode.id) {
        // Get user data and set it to req.user
        const user = await userModel.findById(tokenDecode.id).select('-password');

        if (!user) {
          return res.json({
            success: false,
            message: "User not found",
          });
        }

        req.user = user;
        req.body.userId = tokenDecode.id;
      } else {
        return res.json({
          success: false,
          message: "Not Authorized. Login Again",
        });
      }

      next(); // Proceed to the next middleware or route handler
    } catch (error) {
      res.json({ success: false, message: error.message });
    }
  };
  
  export default userAuth;
  
