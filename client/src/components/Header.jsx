import { useContext } from "react";
import { assets } from "../assets/assets";
import { AppContent } from "../context/AppContext";
import { useNavigate } from "react-router-dom";

const Header = () => {

  const {userData} = useContext(AppContent);
  const navigate = useNavigate();

  return (
    <>
      <div className="flex flex-col items-center mt-20 px-4 text-center text-gray-800">
        {/* Profile Image with Animation */}
        <div className="relative mb-8">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full blur-lg opacity-30 pulse-glow"></div>
          <img
            src={assets.header_img}
            alt="Profile"
            className="relative w-36 h-36 rounded-full border-4 border-white shadow-elegant hover-lift float-animation"
          />
        </div>

        {/* Welcome Message with Staggered Animation */}
        <div className="slide-in-up space-y-4">
          <h1 className="flex items-center justify-center gap-3 text-xl sm:text-3xl font-bold mb-2 gradient-text">
            <span className="slide-in-left">Hey {userData ? userData.name: 'User'}!</span>
            <img
              className="w-8 aspect-square hover:animate-bounce transition-transform duration-300"
              src={assets.hand_wave}
              alt="Wave"
            />
          </h1>

          <h2 className="text-3xl sm:text-5xl font-bold mb-6 slide-in-right" style={{animationDelay: '0.2s'}}>
            <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
              Welcome to our app
            </span>
          </h2>

          <div className="slide-in-up" style={{animationDelay: '0.4s'}}>
            <p className="mb-8 max-w-lg text-lg text-gray-700 leading-relaxed mx-auto text-center">
              Harness the power of <span className="font-semibold text-blue-600">AI-Transformer technology</span> to
              predict brain tumor diseases with unprecedented accuracy and speed.
            </p>
          </div>

          {/* Enhanced Get Started Button */}
          <div className="slide-in-up" style={{animationDelay: '0.6s'}}>
            <button
              onClick={() => navigate("/login")}
              className="btn-primary group relative overflow-hidden px-12 py-4 text-lg font-semibold"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative flex items-center gap-2">
                <svg className="w-5 h-5 group-hover:animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                <span >Get Started</span>
                <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </button>
          </div>

          {/* Feature Highlights */}
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl slide-in-up" style={{animationDelay: '0.8s'}}>
            <div className="card-elegant p-6 text-center hover-lift">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">AI-Powered</h3>
              <p className="text-sm text-gray-600">Advanced machine learning algorithms for accurate predictions</p>
            </div>

            <div className="card-elegant p-6 text-center hover-lift" style={{animationDelay: '0.1s'}}>
              <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Fast Results</h3>
              <p className="text-sm text-gray-600">Get instant analysis results in seconds</p>
            </div>

            <div className="card-elegant p-6 text-center hover-lift" style={{animationDelay: '0.2s'}}>
              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Secure</h3>
              <p className="text-sm text-gray-600">Your medical data is protected with enterprise-grade security</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Header;
