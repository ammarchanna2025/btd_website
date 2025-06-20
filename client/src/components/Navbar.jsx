

import { useContext } from "react";
import { assets } from "../assets/assets";
import { useNavigate } from "react-router-dom";
import { AppContent } from "../context/AppContext";
import { toast } from "react-toastify";
import axios from "axios";

const Navbar = () => {
  const navigate = useNavigate();
  const { userData, logout, backendUrl } = useContext(AppContent);

  const handleNavigation = () => {
    if (userData?.role === 'admin') {
      navigate('/admin');
    } else if (userData?.role === 'doctor') {
      navigate('/doctor');
    } else if (userData?.role === 'user') {
      navigate('/dashboard');
    } else {
      navigate('/');
    }
  };

  const getRoleDisplayName = (role) => {
    switch (role) {
      case 'admin': return 'Administrator';
      case 'doctor': return 'Doctor';
      case 'user': return 'Patient';
      default: return 'User';
    }
  };

    const sendVerificationOtp = async ()=>{
      try {
        axios.defaults.withCredentials = true;
      const { data } = await axios.post(backendUrl + '/api/auth/send-verify-otp')
        if(data.success){
          navigate('/email-verify')
          toast.success(data.message)
        }
        else{
          toast.error(data.error)
        }
      } catch (error) {
        toast.error(error.message)        
      }
    }



  return (
    <>
      <div className="w-full flex justify-between items-center p-4 sm:p-6 sm:px-24 bg-white/95 backdrop-blur-md shadow-elegant border-b border-gray-200/50  top-0 z-50">
        <div
          onClick={handleNavigation}
          className="cursor-pointer hover-lift"
        >
          <img src={assets.logo} alt="BTD Logo" className="w-28 h-24 sm:w-32 hover:scale-105 transition-transform duration-300  " />
        </div>

        {userData ? (
          <div className="flex items-center space-x-4">
            {/* Role-based navigation links */}
            <div className="hidden md:flex items-center space-x-6">
              {userData.role === 'user' && (
                <>
                  <button
                    onClick={() => navigate('/dashboard')}
                    className="relative text-gray-700 hover:text-blue-600 font-medium px-4 py-2 rounded-lg hover:bg-blue-50 transition-all duration-300 group"
                  >
                    <span className="relative z-10">Dashboard</span>
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
                  </button>
                </>
              )}

              {userData.role === 'admin' && (
                <>
                  <button
                    onClick={() => navigate('/admin')}
                    className="relative text-gray-700 hover:text-blue-600 font-medium px-4 py-2 rounded-lg hover:bg-blue-50 transition-all duration-300 group"
                  >
                    <span className="relative z-10">Admin Panel</span>
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
                  </button>
                </>
              )}

              {userData.role === 'doctor' && (
                <>
                  <button
                    onClick={() => navigate('/doctor')}
                    className="relative text-gray-700 hover:text-blue-600 font-medium px-4 py-2 rounded-lg hover:bg-blue-50 transition-all duration-300 group"
                  >
                    <span className="relative z-10">Doctor Panel</span>
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
                  </button>
                </>
              )}
            </div>

            {/* User dropdown */}
            <div className="relative group">
              <div className="flex items-center space-x-3 cursor-pointer hover-lift">
                <div className="w-10 h-10 flex justify-center items-center rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium shadow-lg hover:shadow-xl transition-all duration-300 pulse-glow">
                  {userData.name[0].toUpperCase()}
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-semibold text-gray-900">{userData.name}</p>
                  <p className="text-xs text-blue-600 font-medium">{getRoleDisplayName(userData.role)}</p>
                </div>
                <svg className="w-4 h-4 text-gray-400 group-hover:text-blue-600 transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>

              <div className="absolute hidden group-hover:block top-full right-0 z-20 mt-2 w-56 bg-white rounded-xl shadow-elegant-lg border border-gray-200 slide-in-up">
                <div className="py-2">
                  <div className="px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-purple-50">
                    <p className="text-sm font-semibold text-gray-900">{userData.name}</p>
                    <p className="text-xs text-gray-600">{userData.email}</p>
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 mt-1">
                      {getRoleDisplayName(userData.role)}
                    </span>
                  </div>

                  {!userData.isAccountVerified && (
                    <button
                      onClick={sendVerificationOtp}
                      className="w-full text-left px-4 py-3 text-sm text-yellow-600 hover:bg-yellow-50 transition-colors duration-200 flex items-center"
                    >
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Verify Email
                    </button>
                  )}

                  {userData.role === 'doctor' && !userData.isApproved && (
                    <div className="px-4 py-3 text-sm text-orange-600 bg-orange-50 flex items-center">
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Account Pending Approval
                    </div>
                  )}

                  <button
                    onClick={logout}
                    className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors duration-200 flex items-center"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    Logout
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <button
            onClick={() => navigate("/login")}
            className="btn-primary group relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative flex items-center gap-2">
              <span>Login</span>
              <img src={assets.arrow_icon} alt="" className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
            </div>
          </button>
        )}
      </div>
    </>
  );
};

export default Navbar;
