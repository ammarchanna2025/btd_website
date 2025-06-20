import jwt from 'jsonwebtoken';
import userModel from '../models/userModel.js';

// Middleware to check if user has required role
const roleAuth = (allowedRoles) => {
    return async (req, res, next) => {
        try {
            // Try to get token from Authorization header first, then fallback to cookies
            let token = req.headers.authorization?.replace('Bearer ', '');

            if (!token) {
                token = req.cookies?.token;
            }

            if (!token) {
                return res.status(401).json({
                    success: false,
                    message: "Not Authorized. Login Again"
                });
            }

            const tokenDecode = jwt.verify(token, process.env.JWT_SECRET);
            const user = await userModel.findById(tokenDecode.id).select('-password');

            if (!user) {
                return res.status(401).json({ 
                    success: false, 
                    message: "User not found" 
                });
            }

            // Allow unverified admin and regular user accounts
            // For doctors, allow access if they are approved (admin has vetted them)
            // Only block unverified AND unapproved doctors
            if (!user.isAccountVerified && user.role === 'doctor' && !user.isApproved) {
                return res.status(401).json({
                    success: false,
                    message: "Doctor account not verified and pending approval. Please verify your email and wait for admin approval."
                });
            }

            // Check if user role is in allowed roles
            if (!allowedRoles.includes(user.role)) {
                return res.status(403).json({ 
                    success: false, 
                    message: "Access denied. Insufficient permissions" 
                });
            }

            // For doctors, check if they are approved
            if (user.role === 'doctor' && !user.isApproved) {
                return res.status(403).json({ 
                    success: false, 
                    message: "Doctor account pending approval" 
                });
            }

            req.user = user;
            next();

        } catch (error) {
            console.log(error);
            res.status(401).json({ 
                success: false, 
                message: "Invalid token" 
            });
        }
    };
};

// Specific role middlewares
export const userAuth = roleAuth(['user']);
export const adminAuth = roleAuth(['admin']);
export const doctorAuth = roleAuth(['doctor']);
export const userOrDoctorAuth = roleAuth(['user', 'doctor']);
export const adminOrDoctorAuth = roleAuth(['admin', 'doctor']);
export const allRolesAuth = roleAuth(['user', 'admin', 'doctor']);

export default roleAuth;
