import React, { useContext } from "react";
import { useState } from "react";
import { assets } from "../assets/assets";
import { useNavigate } from "react-router-dom";
import { AppContent } from "../context/AppContext";
import { toast } from "react-toastify";
import axios from "axios";

const ResetPassword = () => {

  const {backendUrl} = useContext(AppContent);
  axios.defaults.withCredentials = true;


  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [isEmailSent, setIsEmailSent] = useState("");
  const [otp, setOtp] = useState(0);
  const [isOtpSubmitted, setIsOtpSubmitted] = useState(false);

  const inputRefs = React.useRef([]);
  const handleInput = (e, index) => {
    if (e.target.value.length > 0 && index < inputRefs.current.length - 1) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && e.target.value === "" && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    const paste = e.clipboardData.getData("text");
    const pasteArray = paste.split("");
    pasteArray.forEach((char, index) => {
      if (inputRefs.current[index]) {
        inputRefs.current[index].value = char;
      }
    });
  };

  const onSubmitEmail = async (e)=>{
    e.preventDefault();
    try {
        const {data} = await axios.post(backendUrl + '/api/auth/send-reset-otp',{email})

        data.success ? toast.success(data.message) : toast.error(data.message);
        data.success && setIsEmailSent(true);  
    } catch (error) {
      toast.error(error.message);
      
    }
  }

  const onSubmitOTP = async (e)=>{
    e.preventDefault();
    const otpArray = inputRefs.current.map(e => e.value);
    setOtp(otpArray.join(''));
    setIsOtpSubmitted(true);
  }

  const onSubmitNewPassword = async (e)=>{
    e.preventDefault();
    try {
        const {data} = await axios.post(backendUrl + '/api/auth/reset-password',{email , otp , newPassword})
        data.success ? toast.success(data.message) : toast.error(data.message);
        data.success && navigate('/login'); 
    } catch (error) {
      toast.error(error.message);
      
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 medical-pattern flex items-center justify-center px-4 sm:px-6 lg:px-8">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-blue-400 rounded-full opacity-60 float-animation"></div>
        <div className="absolute top-1/3 right-1/4 w-1 h-1 bg-purple-400 rounded-full opacity-40 float-animation" style={{animationDelay: '1s'}}></div>
        <div className="absolute bottom-1/4 left-1/3 w-3 h-3 bg-indigo-400 rounded-full opacity-30 float-animation" style={{animationDelay: '2s'}}></div>
        <div className="absolute top-1/2 right-1/3 w-1.5 h-1.5 bg-cyan-400 rounded-full opacity-50 float-animation" style={{animationDelay: '0.5s'}}></div>
      </div>

      {/* Logo */}
      <div
        onClick={() => navigate('/')}
        className="absolute left-4 sm:left-8 top-4 sm:top-8 cursor-pointer hover-lift z-10"
      >
        <div className="flex items-center space-x-3 group">
          <div className="medical-primary w-10 h-10 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300 transform group-hover:scale-110">
            <svg width="24" height="24" viewBox="0 0 100 100" className="text-white">
              <path d="M30 40 Q50 20 70 40 Q50 60 30 40" fill="currentColor" opacity="0.9"/>
              <circle cx="40" cy="35" r="3" fill="currentColor"/>
              <circle cx="60" cy="35" r="3" fill="currentColor"/>
              <path d="M35 50 Q50 60 65 50" stroke="currentColor" strokeWidth="2" fill="none"/>
            </svg>
          </div>
          <span className="hidden sm:block text-lg font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent group-hover:from-purple-600 group-hover:to-blue-600 transition-all duration-300">
            Brain Tumor Detection
          </span>
        </div>
      </div>

      {/* Email Form */}
      {!isEmailSent && (
        <div className="relative z-10 w-full max-w-md">
          <div className="medical-card p-8 slide-in-up">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="flex justify-center mb-4">
                <div className="medical-primary w-16 h-16 rounded-2xl flex items-center justify-center shadow-xl pulse-glow">
                  <svg width="32" height="32" className="text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                  </svg>
                </div>
              </div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
                Reset Password
              </h1>
              <p className="text-gray-600">
                Enter your registered email address to receive a reset code
              </p>
            </div>

            <form onSubmit={onSubmitEmail} className="space-y-6">
              {/* Email Field */}
              <div className="relative group slide-in-up" style={{animationDelay: '0.1s'}}>
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <svg className="w-5 h-5 text-blue-400 group-focus-within:text-blue-600 transition-colors duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                  </svg>
                </div>
                <input
                  type="email"
                  placeholder="Email Address"
                  className="w-full pl-12 pr-4 py-3 bg-white border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-900 placeholder-gray-500"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full group relative overflow-hidden py-3 px-6 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-purple-600 hover:to-blue-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 slide-in-up"
                style={{animationDelay: '0.2s'}}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative flex items-center justify-center space-x-2">
                  <svg className="w-5 h-5 group-hover:animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                  <span>Send Reset Code</span>
                </div>
              </button>
            </form>

            {/* Back to Login */}
            <div className="mt-6 text-center slide-in-up" style={{animationDelay: '0.3s'}}>
              <p className="text-gray-600">
                Remember your password?{" "}
                <button
                  onClick={() => navigate('/login')}
                  className="text-blue-600 hover:text-blue-800 font-semibold transition-colors duration-200 hover:underline focus:outline-none"
                >
                  Back to Login
                </button>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* OTP Form */}
      {!isOtpSubmitted && isEmailSent && (
        <div className="relative z-10 w-full max-w-md">
          <div className="medical-card p-8 slide-in-up">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="flex justify-center mb-4">
                <div className="medical-secondary w-16 h-16 rounded-2xl flex items-center justify-center shadow-xl pulse-glow">
                  <svg width="32" height="32" className="text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent mb-2">
                Verify Code
              </h1>
              <p className="text-gray-600">
                Enter the 6-digit code sent to your email
              </p>
              <p className="text-sm text-blue-600 mt-2 font-medium">{email}</p>
            </div>

            <form onSubmit={onSubmitOTP} className="space-y-6">
              {/* OTP Input */}
              <div className="slide-in-up" style={{animationDelay: '0.1s'}}>
                <div className="flex justify-center space-x-3 mb-6" onPaste={handlePaste}>
                  {Array(6)
                    .fill(0)
                    .map((_, index) => (
                      <input
                        key={index}
                        className="w-12 h-12 text-center text-xl font-bold bg-white border-2 border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-900"
                        type="text"
                        maxLength="1"
                        required
                        ref={(e) => (inputRefs.current[index] = e)}
                        onInput={(e) => handleInput(e, index)}
                        onKeyDown={(e) => handleKeyDown(e, index)}
                      />
                    ))}
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full group relative overflow-hidden py-3 px-6 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-blue-600 hover:to-cyan-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 slide-in-up"
                style={{animationDelay: '0.2s'}}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative flex items-center justify-center space-x-2">
                  <svg className="w-5 h-5 group-hover:animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Verify Code</span>
                </div>
              </button>
            </form>

            {/* Resend Code */}
            <div className="mt-6 text-center slide-in-up" style={{animationDelay: '0.3s'}}>
              <p className="text-gray-600">
                Didn't receive the code?{" "}
                <button
                  onClick={onSubmitEmail}
                  className="text-blue-600 hover:text-blue-800 font-semibold transition-colors duration-200 hover:underline focus:outline-none"
                >
                  Resend Code
                </button>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* New Password Form */}
      {isOtpSubmitted && isEmailSent && (
        <div className="relative z-10 w-full max-w-md">
          <div className="medical-card p-8 slide-in-up">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="flex justify-center mb-4">
                <div className="medical-success w-16 h-16 rounded-2xl flex items-center justify-center shadow-xl pulse-glow">
                  <svg width="32" height="32" className="text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
              </div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-2">
                New Password
              </h1>
              <p className="text-gray-600">
                Create a strong password for your account
              </p>
            </div>

            <form onSubmit={onSubmitNewPassword} className="space-y-6">
              {/* Password Field */}
              <div className="relative group slide-in-up" style={{animationDelay: '0.1s'}}>
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <svg className="w-5 h-5 text-green-400 group-focus-within:text-green-600 transition-colors duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <input
                  type="password"
                  placeholder="New Password"
                  className="w-full pl-12 pr-4 py-3 bg-white border border-green-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 text-gray-900 placeholder-gray-500"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>

              {/* Password Requirements */}
              <div className="bg-green-50 border border-green-200 rounded-xl p-4 slide-in-up" style={{animationDelay: '0.2s'}}>
                <p className="text-sm text-green-800 font-medium mb-2">Password Requirements:</p>
                <ul className="text-xs text-green-700 space-y-1">
                  <li>• At least 8 characters long</li>
                  <li>• Include uppercase and lowercase letters</li>
                  <li>• Include at least one number</li>
                  <li>• Include at least one special character</li>
                </ul>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full group relative overflow-hidden py-3 px-6 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-emerald-600 hover:to-green-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 slide-in-up"
                style={{animationDelay: '0.3s'}}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative flex items-center justify-center space-x-2">
                  <svg className="w-5 h-5 group-hover:animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Reset Password</span>
                </div>
              </button>
            </form>

            {/* Success Message */}
            <div className="mt-6 text-center slide-in-up" style={{animationDelay: '0.4s'}}>
              <p className="text-gray-600 text-sm">
                After resetting, you'll be redirected to the login page
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResetPassword;
