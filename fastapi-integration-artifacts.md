# FastAPI Integration Artifacts

## 1. Updated Mongoose Schema for FastAPI Results

```javascript
// server/models/fastapiAnalysisModel.js
import mongoose from "mongoose";

const fastapiAnalysisSchema = new mongoose.Schema({
    patient_id: {
        type: String,
        required: true
    },
    tumor_core: {
        type: String,
        required: true
    },
    whole_tumor: {
        type: String,
        required: true
    },
    enhancing_tumor: {
        type: String,
        required: true
    },
    volumes_mm3: {
        tumor_core: {
            type: String,
            required: true
        },
        whole_tumor: {
            type: String,
            required: true
        },
        enhancing_tumor: {
            type: String,
            required: true
        },
        brain_volume: {
            type: String,
            required: true
        }
    },
    confidence: {
        tumor_core: {
            type: Number,
            default: null
        },
        whole_tumor: {
            type: Number,
            default: null
        },
        enhancing_tumor: {
            type: Number,
            default: null
        }
    },
    stage: {
        brain_volume: {
            type: String,
            required: true
        }
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
        required: true
    },
    mriUploadId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'mriUpload',
        required: false
    }
});

const fastapiAnalysisModel = mongoose.models.fastapiAnalysis || mongoose.model('fastapiAnalysis', fastapiAnalysisSchema);

export default fastapiAnalysisModel;
```

## 2. Updated Express.js Backend Integration

```javascript
// server/controllers/fastapiController.js
import axios from 'axios';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import fastapiAnalysisModel from '../models/fastapiAnalysisModel.js';
import mriUploadModel from '../models/mriUploadModel.js';

const FASTAPI_URL = process.env.FASTAPI_URL || 'http://localhost:8000';

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = 'uploads/nifti';
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        // Keep original filename for NIfTI files
        cb(null, file.originalname);
    }
});

const fileFilter = (req, file, cb) => {
    // Accept only .nii and .nii.gz files
    if (file.originalname.match(/\.(nii|nii\.gz)$/)) {
        cb(null, true);
    } else {
        cb(new Error('Only .nii and .nii.gz files are allowed!'), false);
    }
};

export const upload = multer({ 
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 500 * 1024 * 1024 // 500MB limit for NIfTI files
    }
});

// Analyze tumor using FastAPI
export const analyzeTumorFastAPI = async (req, res) => {
    try {
        const { patient_id, image_path } = req.body;
        const uploadedFile = req.file;

        let analysisPayload;
        let fastapiEndpoint;

        if (uploadedFile) {
            // File upload scenario - use /upload-and-analyze endpoint
            fastapiEndpoint = `${FASTAPI_URL}/upload-and-analyze`;
            
            // Create FormData for file upload
            const FormData = (await import('form-data')).default;
            const formData = new FormData();
            formData.append('patient_id', patient_id);
            formData.append('file', fs.createReadStream(uploadedFile.path), {
                filename: uploadedFile.originalname,
                contentType: 'application/octet-stream'
            });

            analysisPayload = formData;
        } else if (image_path) {
            // File path scenario - use /analyze endpoint
            fastapiEndpoint = `${FASTAPI_URL}/analyze`;
            analysisPayload = {
                patient_id: patient_id,
                image: image_path
            };
        } else {
            return res.status(400).json({
                success: false,
                message: 'Either upload a file or provide an image path'
            });
        }

        console.log(`Calling FastAPI endpoint: ${fastapiEndpoint}`);
        console.log(`Patient ID: ${patient_id}`);

        // Call FastAPI
        const fastapiResponse = await axios.post(fastapiEndpoint, analysisPayload, {
            headers: uploadedFile ? analysisPayload.getHeaders() : { 'Content-Type': 'application/json' },
            timeout: 300000 // 5 minutes timeout
        });

        const results = fastapiResponse.data.results;

        // Save results to MongoDB
        const analysisRecord = new fastapiAnalysisModel({
            patient_id: patient_id,
            tumor_core: results.tumor_core,
            whole_tumor: results.whole_tumor,
            enhancing_tumor: results.enhancing_tumor,
            volumes_mm3: results.volumes_mm3,
            confidence: results.confidence,
            stage: results.stage,
            userId: req.user._id,
            mriUploadId: uploadedFile ? null : null // Could link to existing upload if needed
        });

        await analysisRecord.save();

        // Clean up uploaded file if it was temporary
        if (uploadedFile && fs.existsSync(uploadedFile.path)) {
            fs.unlinkSync(uploadedFile.path);
        }

        res.json({
            success: true,
            message: 'Tumor analysis completed successfully',
            results: results,
            analysisId: analysisRecord._id
        });

    } catch (error) {
        console.error('FastAPI Analysis Error:', error);
        
        // Clean up uploaded file on error
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        if (error.code === 'ECONNREFUSED') {
            return res.status(503).json({
                success: false,
                message: 'FastAPI server is unavailable. Please try again later.'
            });
        }

        if (error.response) {
            return res.status(error.response.status).json({
                success: false,
                message: error.response.data.detail || 'FastAPI analysis failed',
                error: error.response.data
            });
        }

        res.status(500).json({
            success: false,
            message: 'Internal server error during analysis',
            error: error.message
        });
    }
};

// Get FastAPI analysis history
export const getFastapiAnalysisHistory = async (req, res) => {
    try {
        const analyses = await fastapiAnalysisModel.find({ userId: req.user._id })
            .sort({ createdAt: -1 })
            .limit(50);

        res.json({
            success: true,
            analyses: analyses
        });

    } catch (error) {
        console.error('Error fetching analysis history:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching analysis history'
        });
    }
};

// Get specific FastAPI analysis
export const getFastapiAnalysis = async (req, res) => {
    try {
        const { analysisId } = req.params;
        
        const analysis = await fastapiAnalysisModel.findOne({
            _id: analysisId,
            userId: req.user._id
        });

        if (!analysis) {
            return res.status(404).json({
                success: false,
                message: 'Analysis not found'
            });
        }

        res.json({
            success: true,
            analysis: analysis
        });

    } catch (error) {
        console.error('Error fetching analysis:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching analysis'
        });
    }
};
```

## 3. Express.js Routes

```javascript
// server/routes/fastapiRoutes.js
import express from 'express';
import { analyzeTumorFastAPI, getFastapiAnalysisHistory, getFastapiAnalysis, upload } from '../controllers/fastapiController.js';
import userAuth from '../middleware/userAuth.js';

const fastapiRouter = express.Router();

// Analyze tumor - supports both file upload and file path
fastapiRouter.post('/analyze', userAuth, upload.single('nifti_file'), analyzeTumorFastAPI);

// Get analysis history
fastapiRouter.get('/history', userAuth, getFastapiAnalysisHistory);

// Get specific analysis
fastapiRouter.get('/analysis/:analysisId', userAuth, getFastapiAnalysis);

export { fastapiRouter };
```

## 4. React Component for Tumor Analysis

```jsx
// client/src/components/TumorAnalysisForm.jsx
import React, { useState, useContext } from 'react';
import axios from 'axios';
import { AppContent } from '../context/AppContext';
import { toast } from 'react-toastify';

const TumorAnalysisForm = () => {
    const { backendUrl, token } = useContext(AppContent);
    const [formData, setFormData] = useState({
        patient_id: 'BRATS_876',
        image_path: '',
        file: null
    });
    const [analysisMode, setAnalysisMode] = useState('file'); // 'file' or 'path'
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState(null);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Validate file type
            if (!file.name.match(/\.(nii|nii\.gz)$/)) {
                toast.error('Please select a .nii or .nii.gz file');
                return;
            }
            setFormData(prev => ({
                ...prev,
                file: file
            }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setResults(null);

        try {
            const submitData = new FormData();
            submitData.append('patient_id', formData.patient_id);

            if (analysisMode === 'file' && formData.file) {
                submitData.append('nifti_file', formData.file);
            } else if (analysisMode === 'path' && formData.image_path) {
                submitData.append('image_path', formData.image_path);
            } else {
                toast.error('Please provide either a file or file path');
                setLoading(false);
                return;
            }

            const response = await axios.post(
                `${backendUrl}/api/fastapi/analyze`,
                submitData,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'multipart/form-data'
                    },
                    timeout: 300000 // 5 minutes
                }
            );

            if (response.data.success) {
                setResults(response.data.results);
                toast.success('Tumor analysis completed successfully!');
            } else {
                toast.error(response.data.message || 'Analysis failed');
            }

        } catch (error) {
            console.error('Analysis error:', error);
            
            if (error.code === 'ECONNABORTED') {
                toast.error('Analysis timeout. Please try again.');
            } else if (error.response) {
                toast.error(error.response.data.message || 'Analysis failed');
            } else {
                toast.error('Network error. Please check your connection.');
            }
        } finally {
            setLoading(false);
        }
    };

    const getStageColor = (stage) => {
        switch (stage) {
            case 'Stage I': return 'text-green-600 bg-green-100';
            case 'Stage II': return 'text-yellow-600 bg-yellow-100';
            case 'Stage III': return 'text-orange-600 bg-orange-100';
            case 'Stage IV': return 'text-red-600 bg-red-100';
            default: return 'text-gray-600 bg-gray-100';
        }
    };

    const getConfidenceColor = (confidence) => {
        if (confidence >= 0.8) return 'text-green-600';
        if (confidence >= 0.6) return 'text-yellow-600';
        return 'text-red-600';
    };

    return (
        <div className="medical-card p-6 space-y-6">
            {/* Header */}
            <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    FastAPI Tumor Analysis
                </h2>
                <p className="text-gray-600">
                    Advanced AI-powered brain tumor segmentation using MONAI UNet
                </p>
            </div>

            {/* Analysis Mode Selection */}
            <div className="flex justify-center space-x-4 mb-6">
                <button
                    type="button"
                    onClick={() => setAnalysisMode('file')}
                    className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                        analysisMode === 'file'
                            ? 'bg-blue-600 text-white shadow-lg'
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                >
                    Upload File
                </button>
                <button
                    type="button"
                    onClick={() => setAnalysisMode('path')}
                    className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                        analysisMode === 'path'
                            ? 'bg-blue-600 text-white shadow-lg'
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                >
                    File Path
                </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Patient ID */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Patient ID
                    </label>
                    <input
                        type="text"
                        name="patient_id"
                        value={formData.patient_id}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="e.g., BRATS_876"
                        required
                    />
                </div>

                {/* File Upload Mode */}
                {analysisMode === 'file' && (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            NIfTI File (.nii or .nii.gz)
                        </label>
                        <input
                            type="file"
                            accept=".nii,.nii.gz"
                            onChange={handleFileChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            required
                        />
                        {formData.file && (
                            <p className="text-sm text-gray-600 mt-1">
                                Selected: {formData.file.name}
                            </p>
                        )}
                    </div>
                )}

                {/* File Path Mode */}
                {analysisMode === 'path' && (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Image Path (FLAIR modality _0000.nii.gz)
                        </label>
                        <input
                            type="text"
                            name="image_path"
                            value={formData.image_path}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="e.g., D:/mern-auth/api/dataset/imagesTs/BRATS_485_0000.nii.gz"
                            required
                        />
                    </div>
                )}

                {/* Submit Button */}
                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-purple-600 hover:to-blue-600 text-white font-semibold py-3 px-6 rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                    {loading ? (
                        <div className="flex items-center justify-center space-x-2">
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                            <span>Analyzing...</span>
                        </div>
                    ) : (
                        'Analyze Tumor'
                    )}
                </button>
            </form>

            {/* Results Display */}
            {results && (
                <div className="mt-8 space-y-6 slide-in-up">
                    <h3 className="text-xl font-bold text-gray-900 text-center">
                        Analysis Results
                    </h3>

                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {[
                            { key: 'tumor_core', label: 'Tumor Core', icon: '🎯', color: 'blue' },
                            { key: 'whole_tumor', label: 'Whole Tumor', icon: '🧠', color: 'green' },
                            { key: 'enhancing_tumor', label: 'Enhancing Tumor', icon: '⚡', color: 'yellow' }
                        ].map((item) => (
                            <div key={item.key} className="medical-card p-4">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center space-x-2">
                                        <span className="text-2xl">{item.icon}</span>
                                        <h4 className="font-semibold text-gray-900">{item.label}</h4>
                                    </div>
                                </div>
                                
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-sm text-gray-600">Percentage:</span>
                                        <span className="font-bold text-lg">{results[item.key]}</span>
                                    </div>
                                    
                                    <div className="flex justify-between">
                                        <span className="text-sm text-gray-600">Volume:</span>
                                        <span className="font-medium">{results.volumes_mm3[item.key]}</span>
                                    </div>
                                    
                                    {results.confidence[item.key] !== null && (
                                        <div className="flex justify-between">
                                            <span className="text-sm text-gray-600">Confidence:</span>
                                            <span className={`font-medium ${getConfidenceColor(results.confidence[item.key])}`}>
                                                {(results.confidence[item.key] * 100).toFixed(1)}%
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Stage and Brain Volume */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="medical-card p-4">
                            <h4 className="font-semibold text-gray-900 mb-3">Tumor Stage</h4>
                            <div className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${getStageColor(results.stage.brain_volume)}`}>
                                {results.stage.brain_volume}
                            </div>
                        </div>
                        
                        <div className="medical-card p-4">
                            <h4 className="font-semibold text-gray-900 mb-3">Brain Volume</h4>
                            <p className="text-lg font-bold text-gray-900">
                                {results.volumes_mm3.brain_volume}
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TumorAnalysisForm;
```

## 5. Testing Instructions

### Local Testing Setup:

1. **Start FastAPI Server:**
   ```bash
   cd api
   uvicorn main:app --reload --port 8000
   ```

2. **Update Express Server:**
   - Add the new route to `server/server.js`:
   ```javascript
   import { fastapiRouter } from "./routes/fastapiRoutes.js";
   app.use('/api/fastapi', fastapiRouter);
   ```

3. **Environment Variables:**
   Add to `server/.env`:
   ```
   FASTAPI_URL=http://localhost:8000
   ```

4. **Install Dependencies:**
   ```bash
   cd server
   npm install axios form-data
   ```

5. **Test with Sample File:**
   - Place `BRATS_485_0000.nii.gz` in `api/dataset/imagesTs/`
   - Ensure corresponding modalities exist:
     - `BRATS_485_0001.nii.gz` (T1)
     - `BRATS_485_0002.nii.gz` (T1CE)  
     - `BRATS_485_0003.nii.gz` (T2)

6. **Frontend Integration:**
   - Import and use `TumorAnalysisForm` in your React app
   - Ensure proper routing and authentication context

### Testing Scenarios:

1. **File Upload Test:**
   - Upload a .nii.gz file via the form
   - Verify FastAPI receives and processes the file

2. **File Path Test:**
   - Provide path to existing FLAIR file
   - Verify all 4 modalities are found and processed

3. **Error Handling Test:**
   - Test with invalid file types
   - Test with missing modality files
   - Test with FastAPI server down

The integration provides a complete bridge between your MERN stack and FastAPI, with proper error handling, file management, and result storage in MongoDB.
