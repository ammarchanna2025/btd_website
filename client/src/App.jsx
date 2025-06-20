import { Routes, Route } from "react-router-dom"
import { useContext } from 'react'
import { AppContent } from './context/AppContext'
import Home from './pages/Home'
import Login from './pages/Login'
import EmailVerify from './pages/EmailVerify'
import ResetPassword from './pages/ResetPassword'
import UserDashboard from './pages/UserDashboard'
import AdminDashboard from './pages/AdminDashboard'
import DoctorDashboard from './pages/DoctorDashboard'
import DoctorTest from './pages/DoctorTest'
import RoleBasedRoute from './components/RoleBasedRoute'
import LoadingScreen from './components/LoadingScreen'
import { ToastContainer } from 'react-toastify';
import 'react-toastify/ReactToastify.css';

const App = () => {
  const { loading } = useContext(AppContent);

  // Show loading screen while checking authentication
  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <>
    <ToastContainer/>
    <Routes>
      <Route path='/' element={<Home/>}/>
      <Route path='/login' element={<Login/>}/>
      <Route path='/email-verify' element={<EmailVerify/>}/>
      <Route path='/reset-password' element={<ResetPassword/>}/>

      {/* Role-based protected routes */}
      <Route path='/dashboard' element={
        <RoleBasedRoute allowedRoles={['user']}>
          <UserDashboard/>
        </RoleBasedRoute>
      }/>

      <Route path='/admin' element={
        <RoleBasedRoute allowedRoles={['admin']}>
          <AdminDashboard/>
        </RoleBasedRoute>
      }/>

      <Route path='/doctor' element={
        <RoleBasedRoute allowedRoles={['doctor']}>
          <DoctorDashboard/>
        </RoleBasedRoute>
      }/>

      <Route path='/doctor-test' element={<DoctorTest/>}/>

      {/* Error pages */}
      <Route path='/unauthorized' element={
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center max-w-md mx-auto p-6">
            <div className="mb-6">
              <svg className="mx-auto h-16 w-16 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 15.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">403</h1>
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Access Denied</h2>
            <p className="text-gray-600 mb-6">You don't have permission to access this page. Please login with the appropriate role.</p>
            <div className="space-y-3">
              <a href="/login" className="block w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors">
                Go to Login
              </a>
              <a href="/" className="block w-full border border-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-50 transition-colors">
                Go to Home
              </a>
            </div>
            <div className="mt-6 text-sm text-gray-500">
              <p>Need help? Check your user role and permissions.</p>
            </div>
          </div>
        </div>
      }/>

      <Route path='/pending-approval' element={
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Account Pending Approval</h1>
            <p className="text-gray-600 mb-4">Your doctor account is pending admin approval.</p>
            <a href="/" className="text-blue-600 hover:text-blue-800">Go back to home</a>
          </div>
        </div>
      }/>

      {/* Debug route for testing */}
      <Route path='/debug' element={
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center max-w-md mx-auto p-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Debug Info</h1>
            <div className="text-left bg-white p-4 rounded-lg shadow">
              <p><strong>Frontend:</strong> http://localhost:5173</p>
              <p><strong>Backend:</strong> http://localhost:4001</p>
              <p><strong>Admin Credentials:</strong></p>
              <p>Email: admin@btd.com</p>
              <p>Password: admin123</p>
              <div className="mt-4">
                <a href="/login" className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">
                  Go to Login
                </a>
              </div>
            </div>
          </div>
        </div>
      }/>
    </Routes>
    </>
  )
}

export default App
