import { useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header"
import Navbar from "../components/Navbar"
import { AppContent } from "../context/AppContext";

const Home = () => {
  const navigate = useNavigate();
  const { isLoggedin, userData } = useContext(AppContent);

  useEffect(() => {
    // Redirect logged-in users to their appropriate dashboard
    if (isLoggedin && userData) {
      if (userData.role === 'admin') {
        navigate('/admin');
      } else if (userData.role === 'doctor') {
        navigate('/doctor');
      } else if (userData.role === 'user') {
        navigate('/dashboard');
      }
    }
  }, [isLoggedin, userData, navigate]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[url('/bg_img.png')] bg-cover bg-center relative overflow-hidden">
      {/* Animated background overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 via-purple-900/10 to-indigo-900/20"></div>

      {/* Floating particles animation */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-blue-400 rounded-full opacity-60 float-animation"></div>
        <div className="absolute top-1/3 right-1/4 w-1 h-1 bg-purple-400 rounded-full opacity-40 float-animation" style={{animationDelay: '1s'}}></div>
        <div className="absolute bottom-1/4 left-1/3 w-3 h-3 bg-indigo-400 rounded-full opacity-30 float-animation" style={{animationDelay: '2s'}}></div>
        <div className="absolute top-1/2 right-1/3 w-1.5 h-1.5 bg-cyan-400 rounded-full opacity-50 float-animation" style={{animationDelay: '0.5s'}}></div>
      </div>

      {/* Content with animations */}
      <div className="relative z-10 w-full">
        <div className="slide-in-up">
          <Navbar/>
        </div>
        <div className="slide-in-up" style={{animationDelay: '0.2s'}}>
          <Header/>
        </div>
      </div>
    </div>
  )
}

export default Home