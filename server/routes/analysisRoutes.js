import express from 'express';
import { analyzeMRI, getAnalysisResults, getAllAnalyses } from '../controllers/analysisController.js';
import { userAuth, adminAuth } from '../middleware/roleAuth.js';

export const analysisRouter = express.Router();

// Analyze MRI upload
analysisRouter.post('/analyze/:uploadId', userAuth, analyzeMRI);

// Get analysis results
analysisRouter.get('/results/:uploadId', userAuth, getAnalysisResults);

// Get all analyses (admin only)
analysisRouter.get('/all', adminAuth, getAllAnalyses);
