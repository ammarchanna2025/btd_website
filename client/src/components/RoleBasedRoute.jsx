/* eslint-disable react/prop-types */
import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AppContent } from '../context/AppContext';

const RoleBasedRoute = ({ children, allowedRoles, redirectTo = '/login' }) => {
    const { isLoggedin, userData } = useContext(AppContent);

    // If not logged in, redirect to login
    if (!isLoggedin) {
        return <Navigate to={redirectTo} replace />;
    }

    // If logged in but userData is still loading, show loading spinner
    if (!userData) {
        return <div className="flex justify-center items-center min-h-screen">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
            <p className="ml-4 text-gray-600">Loading user data...</p>
        </div>;
    }

    // Check if user has the required role
    if (allowedRoles && !allowedRoles.includes(userData.role)) {
        return <Navigate to="/unauthorized" replace />;
    }

    // For doctors, check if they are approved
    if (userData.role === 'doctor' && userData.isApproved === false) {
        return <Navigate to="/pending-approval" replace />;
    }

    return children;
};

export default RoleBasedRoute;
