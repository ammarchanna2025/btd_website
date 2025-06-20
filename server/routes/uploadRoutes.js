import express from 'express';
import { upload, uploadMRI, getUserUploads, deleteUpload } from '../controllers/uploadController.js';
import { userAuth } from '../middleware/roleAuth.js';

export const uploadRouter = express.Router();

// Upload MRI image
uploadRouter.post('/mri', userAuth, upload.single('mriImage'), uploadMRI);

// Get user's uploads
uploadRouter.get('/user', userAuth, getUserUploads);

// Delete upload
uploadRouter.delete('/:uploadId', userAuth, deleteUpload);
