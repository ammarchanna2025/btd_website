
/* eslint-disable react/no-unescaped-entities */

import { useContext, useState } from "react";
import { assets } from "../assets/assets";
// import logo from "../assets/logo.svg"
import { useNavigate } from "react-router-dom";
import { AppContent } from "../context/AppContext";
import axios from 'axios'
import { toast } from "react-toastify";
import tokenManager from '../utils/tokenManager';

const Login = () => {

  const navigate = useNavigate();
  const {backendUrl, setIsLoggedin, setUserData, getUserData} = useContext(AppContent);

  const [state, setState] = useState("Sign Up");
  const[name, setName] = useState('');
  const[email, setEmail] = useState('');
  const[password, setPassword] = useState('');
  const[role, setRole] = useState('user');
  const[specialization, setSpecialization] = useState('');
  const[licenseNumber, setLicenseNumber] = useState('');

  const onSubmitHandler = async (e)=>{
    try {
      e.preventDefault();
      
      axios.defaults.withCredentials = true;

      if(state === 'Sign Up'){
        const registrationData = { name, email, password, role };

        // Add doctor-specific fields if role is doctor
        if (role === 'doctor') {
          registrationData.specialization = specialization;
          registrationData.licenseNumber = licenseNumber;
        }

        const {data} = await axios.post(backendUrl + '/api/auth/register', registrationData)

        if(data.success){
          toast.success(data.message || 'Registration successful!');

          // For doctors, they need approval, so redirect to pending page
          if (role === 'doctor') {
            toast.info('Doctor account created. Pending admin approval.');
            navigate('/pending-approval');
          } else {
            // For admin and user, store token and set login state
            if (data.token && data.user) {
              tokenManager.setToken(data.token);
              tokenManager.setUserData(data.user);
              setIsLoggedin(true);
              setUserData(data.user);

              if (role === 'admin') {
                navigate('/admin');
              } else {
                navigate('/dashboard');
              }
            }
          }
        }else{
          toast.error(data.message)
        }
      }else{
        const {data} = await axios.post(backendUrl + '/api/auth/login', {email, password})

        if(data.success){
          // Store token and user data in localStorage
          if (data.token && data.user) {
            tokenManager.setToken(data.token);
            tokenManager.setUserData(data.user);
            setIsLoggedin(true);
            setUserData(data.user);
            toast.success('Login successful!');

            // Navigate based on user role
            const userRole = data.user?.role;
            if (userRole === 'admin') {
              navigate('/admin');
            } else if (userRole === 'doctor') {
              navigate('/doctor');
            } else {
              navigate('/dashboard');
            }
          } else {
            toast.error('Login failed: Invalid response');
          }
        }else{
          toast.error(data.message)
        }

      }
      
    } catch (error) {
      toast.error(error.message)
      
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
          {/* <div className="medical-primary w-10 h-10 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300 transform group-hover:scale-110">
            <svg width="24" height="24" viewBox="0 0 100 100" className="text-white">
              <path d="M30 40 Q50 20 70 40 Q50 60 30 40" fill="currentColor" opacity="0.9"/>
              <circle cx="40" cy="35" r="3" fill="currentColor"/>
              <circle cx="60" cy="35" r="3" fill="currentColor"/>
              <path d="M35 50 Q50 60 65 50" stroke="currentColor" strokeWidth="2" fill="none"/>
            </svg>
          </div> */}
          <img  src={assets.logo} className="w-28 h-24 sm:w-32 hover:scale-105 transition-transform duration-300 " alt="" />
          {/* <span className="hidden sm:block text-lg font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent group-hover:from-purple-600 group-hover:to-blue-600 transition-all duration-300">
            Brain Tumor Detection
          </span> */}
        </div>
      </div>

      {/* Main Form Container */}
      <div className="relative z-10 w-full max-w-md">
        <div className="medical-card p-8 slide-in-up">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              {/* <div className="medical-primary w-16 h-16 rounded-2xl flex items-center justify-center shadow-xl pulse-glow"> */}
                {/* <svg width="32" height="32" viewBox="0 0 100 100" className="text-white">
                  <path d="M30 40 Q50 20 70 40 Q50 60 30 40" fill="currentColor" opacity="0.9"/>
                  <circle cx="40" cy="35" r="4" fill="currentColor"/>
                  <circle cx="60" cy="35" r="4" fill="currentColor"/>
                  <path d="M35 50 Q50 60 65 50" stroke="currentColor" strokeWidth="3" fill="none"/>
                </svg> */}
              {/* </div> */}
            </div>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
              {state === "Sign Up" ? "Create Account" : "Welcome Back"}
            </h2>
            <p className="text-gray-600">
              {state === "Sign Up"
                ? "Join our medical platform for AI-powered brain tumor detection"
                : "Sign in to access your medical dashboard"}
            </p>
          </div>

          <form onSubmit={onSubmitHandler} className="space-y-6">
            {state === "Sign Up" && (
              <div className="space-y-4 slide-in-left" style={{animationDelay: '0.1s'}}>
                {/* Full Name Field */}
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <svg className="w-5 h-5 text-blue-400 group-focus-within:text-blue-600 transition-colors duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <input
                    onChange={e => setName(e.target.value)}
                    value={name}
                    className="w-full pl-12 pr-4 py-3 bg-white border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-900 placeholder-gray-500"
                    type="text"
                    placeholder="Full Name"
                    required
                  />
                </div>

                {/* Role Selection */}
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <svg className="w-5 h-5 text-blue-400 group-focus-within:text-blue-600 transition-colors duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m8 6V8a2 2 0 00-2-2H10a2 2 0 00-2 2v4.01" />
                    </svg>
                  </div>
                  <select
                    value={role}
                    onChange={e => setRole(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-white border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-900 appearance-none cursor-pointer"
                    required
                  >
                    <option value="user">👤 Patient/User</option>
                    <option value="doctor">👨‍⚕️ Doctor/Radiologist</option>
                    <option value="admin">🛡️ Administrator</option>
                  </select>
                  <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                    <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>

                {/* Doctor-specific fields */}
                {role === 'doctor' && (
                  <div className="space-y-4 slide-in-right" style={{animationDelay: '0.2s'}}>
                    {/* Specialization Field */}
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <svg className="w-5 h-5 text-green-400 group-focus-within:text-green-600 transition-colors duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                        </svg>
                      </div>
                      <input
                        onChange={e => setSpecialization(e.target.value)}
                        value={specialization}
                        className="w-full pl-12 pr-4 py-3 bg-white border border-green-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 text-gray-900 placeholder-gray-500"
                        type="text"
                        placeholder="Specialization (e.g., Radiology, Neurology)"
                        required
                      />
                    </div>

                    {/* License Number Field */}
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <svg className="w-5 h-5 text-green-400 group-focus-within:text-green-600 transition-colors duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <input
                        onChange={e => setLicenseNumber(e.target.value)}
                        value={licenseNumber}
                        className="w-full pl-12 pr-4 py-3 bg-white border border-green-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 text-gray-900 placeholder-gray-500"
                        type="text"
                        placeholder="Medical License Number"
                        required
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Email Field */}
            <div className="relative group slide-in-up" style={{animationDelay: state === "Sign Up" ? '0.3s' : '0.1s'}}>
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <svg className="w-5 h-5 text-blue-400 group-focus-within:text-blue-600 transition-colors duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                </svg>
              </div>
              <input
                onChange={e => setEmail(e.target.value)}
                value={email}
                className="w-full pl-12 pr-4 py-3 bg-white border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-900 placeholder-gray-500"
                type="email"
                placeholder="Email Address"
                required
              />
            </div>

            {/* Password Field */}
            <div className="relative group slide-in-up" style={{animationDelay: state === "Sign Up" ? '0.4s' : '0.2s'}}>
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <svg className="w-5 h-5 text-blue-400 group-focus-within:text-blue-600 transition-colors duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <input
                onChange={e => setPassword(e.target.value)}
                value={password}
                className="w-full pl-12 pr-4 py-3 bg-white border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-900 placeholder-gray-500"
                type="password"
                placeholder="Password"
                required
              />
            </div>

            {/* Forgot Password Link */}
            {state === "Login" && (
              <div className="text-right slide-in-up" style={{animationDelay: '0.3s'}}>
                <p
                  onClick={() => navigate('/reset-password')}
                  className="text-blue-600 hover:text-blue-800 cursor-pointer text-sm font-medium transition-colors duration-200 hover:underline"
                >
                  Forgot Password?
                </p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full group relative overflow-hidden py-3 px-6 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-purple-600 hover:to-blue-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 slide-in-up"
              style={{animationDelay: state === "Sign Up" ? '0.5s' : '0.4s'}}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative flex items-center justify-center space-x-2">
                <svg className="w-5 h-5 group-hover:animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {state === "Sign Up" ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                  )}
                </svg>
                <span>{state === "Sign Up" ? "Create Account" : "Sign In"}</span>
              </div>
            </button>
          </form>

          {/* Toggle between Login and Sign Up */}
          <div className="mt-8 text-center slide-in-up" style={{animationDelay: state === "Sign Up" ? '0.6s' : '0.5s'}}>
            {state === "Sign Up" ? (
              <p className="text-gray-600">
                Already have an account?{" "}
                <button
                  onClick={() => setState('Login')}
                  className="text-blue-600 hover:text-blue-800 font-semibold transition-colors duration-200 hover:underline focus:outline-none"
                >
                  Sign in here
                </button>
              </p>
            ) : (
              <p className="text-gray-600">
                Don't have an account?{" "}
                <button
                  onClick={() => setState('Sign Up')}
                  className="text-blue-600 hover:text-blue-800 font-semibold transition-colors duration-200 hover:underline focus:outline-none"
                >
                  Create account
                </button>
              </p>
            )}
          </div>

          {/* Medical disclaimer for doctors */}
          {state === "Sign Up" && role === 'doctor' && (
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-xl slide-in-up" style={{animationDelay: '0.7s'}}>
              <div className="flex items-start space-x-3">
                <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <p className="text-sm text-blue-800 font-medium">Doctor Registration Notice</p>
                  <p className="text-xs text-blue-700 mt-1">
                    Doctor accounts require admin approval before access is granted. You'll be notified once your credentials are verified.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
