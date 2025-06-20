import express from 'express';
import { 
    getDoctorDashboard, 
    getAssignedReports, 
    startReportReview, 
    getAvailableDoctors, 
    getDoctorAnalytics 
} from '../controllers/doctorController.js';
import { doctorAuth, userAuth, allRolesAuth } from '../middleware/roleAuth.js';

export const doctorRouter = express.Router();

// Get doctor dashboard
doctorRouter.get('/dashboard', doctorAuth, getDoctorDashboard);

// Get assigned reports
doctorRouter.get('/reports', doctorAuth, getAssignedReports);

// Start report review
doctorRouter.put('/reports/:reportId/start-review', doctorAuth, startReportReview);

// Get available doctors (for users and admins to assign reports)
doctorRouter.get('/available', allRolesAuth, getAvailableDoctors);

// Get doctor analytics
doctorRouter.get('/analytics', doctorAuth, getDoctorAnalytics);
