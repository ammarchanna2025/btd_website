import express from 'express';
import {
    generateReport,
    getReport,
    assignReportToDoctor,
    verifyReport,
    getUserReports,
    getDoctorReports,
    downloadReportPDF
} from '../controllers/reportController.js';
import { userAuth, doctorAuth, userOrDoctorAuth, allRolesAuth } from '../middleware/roleAuth.js';

export const reportRouter = express.Router();

// Generate report from analysis
reportRouter.post('/generate/:analysisId', userAuth, generateReport);

// Get specific report
reportRouter.get('/:reportId', allRolesAuth, getReport);

// Download report as PDF
reportRouter.get('/:reportId/download', allRolesAuth, downloadReportPDF);

// Assign report to doctor
reportRouter.put('/assign/:reportId', allRolesAuth, assignReportToDoctor);

// Doctor verify/reject report
reportRouter.put('/verify/:reportId', doctorAuth, verifyReport);

// Get user's reports
reportRouter.get('/user/all', allRolesAuth, getUserReports);

// Get doctor's assigned reports
reportRouter.get('/doctor/assigned', doctorAuth, getDoctorReports);
