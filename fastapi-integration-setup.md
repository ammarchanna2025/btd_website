# FastAPI Integration Setup & Testing Guide

## 🚀 Complete Integration Setup

### **1. Install Required Dependencies**

```bash
# Backend dependencies
cd server
npm install axios form-data

# Frontend dependencies (if not already installed)
cd ../client
npm install axios react-toastify
```

### **2. Environment Configuration**

Add to `server/.env`:
```env
FASTAPI_URL=http://localhost:8000
```

### **3. File Structure Verification**

Ensure your project has this structure:
```
mern-auth/
├── server/
│   ├── models/
│   │   └── fastapiAnalysisModel.js ✅ (NEW)
│   ├── controllers/
│   │   └── fastapiController.js ✅ (NEW)
│   ├── routes/
│   │   └── fastapiRoutes.js ✅ (NEW)
│   └── server.js ✅ (UPDATED)
├── client/
│   └── src/
│       └── components/
│           └── TumorAnalysisForm.jsx ✅ (NEW)
└── api/
    ├── main.py ✅ (YOUR FASTAPI)
    └── dataset/
        └── imagesTs/
            ├── BRATS_485_0000.nii.gz (FLAIR)
            ├── BRATS_485_0001.nii.gz (T1)
            ├── BRATS_485_0002.nii.gz (T1CE)
            └── BRATS_485_0003.nii.gz (T2)
```

## 🧪 Testing Instructions

### **Step 1: Start FastAPI Server**
```bash
cd api
uvicorn main:app --reload --port 8000
```

Verify FastAPI is running:
- Visit: http://localhost:8000/docs
- Should see Swagger UI with `/analyze` and `/upload-and-analyze` endpoints

### **Step 2: Start MERN Stack**
```bash
# Terminal 1 - Backend
cd server
npm start

# Terminal 2 - Frontend  
cd client
npm start
```

### **Step 3: Test File Path Analysis**

1. **Prepare Test Data:**
   - Ensure you have all 4 modalities in `api/dataset/imagesTs/`:
     - `BRATS_485_0000.nii.gz` (FLAIR - required)
     - `BRATS_485_0001.nii.gz` (T1)
     - `BRATS_485_0002.nii.gz` (T1CE)
     - `BRATS_485_0003.nii.gz` (T2)

2. **Test via React Component:**
   - Navigate to the page with `TumorAnalysisForm`
   - Select "File Path" mode
   - Enter: `D:/mern-auth/api/dataset/imagesTs/BRATS_485_0000.nii.gz`
   - Patient ID: `BRATS_485`
   - Click "Analyze Tumor"

3. **Expected Result:**
   ```json
   {
     "success": true,
     "message": "Tumor analysis completed successfully",
     "results": {
       "tumor_core": "4.23%",
       "whole_tumor": "8.17%",
       "enhancing_tumor": "2.05%",
       "volumes_mm3": {
         "tumor_core": "10,500mm³",
         "whole_tumor": "20,300mm³",
         "enhancing_tumor": "5,100mm³",
         "brain_volume": "350,000mm³"
       },
       "confidence": {
         "tumor_core": 0.8654,
         "whole_tumor": 0.9123,
         "enhancing_tumor": 0.8231
       },
       "stage": {
         "brain_volume": "Stage II"
       }
     }
   }
   ```

### **Step 4: Test File Upload Analysis**

1. **Prepare Test File:**
   - Have a `.nii.gz` file ready for upload
   - File should be FLAIR modality

2. **Test via React Component:**
   - Select "Upload File" mode
   - Choose your `.nii.gz` file
   - Patient ID: `BRATS_876`
   - Click "Analyze Tumor"

3. **Expected Behavior:**
   - File uploads to Express server
   - Express forwards to FastAPI `/upload-and-analyze`
   - Results displayed in React UI
   - File cleaned up after processing

## 🔧 Integration Points

### **Express.js Backend Integration**

The integration adds these endpoints:
- `POST /api/fastapi/analyze` - Main analysis endpoint
- `GET /api/fastapi/history` - Get user's analysis history
- `GET /api/fastapi/analysis/:analysisId` - Get specific analysis

### **React Frontend Integration**

Add the component to your app:
```jsx
// In your main dashboard or analysis page
import TumorAnalysisForm from './components/TumorAnalysisForm';

function AnalysisPage() {
    return (
        <div>
            <h1>Brain Tumor Analysis</h1>
            <TumorAnalysisForm />
        </div>
    );
}
```

### **MongoDB Storage**

Results are automatically saved to MongoDB with this structure:
```javascript
{
  patient_id: "BRATS_485",
  tumor_core: "4.23%",
  whole_tumor: "8.17%",
  enhancing_tumor: "2.05%",
  volumes_mm3: {
    tumor_core: "10,500mm³",
    whole_tumor: "20,300mm³", 
    enhancing_tumor: "5,100mm³",
    brain_volume: "350,000mm³"
  },
  confidence: {
    tumor_core: 0.8654,
    whole_tumor: 0.9123,
    enhancing_tumor: 0.8231
  },
  stage: {
    brain_volume: "Stage II"
  },
  userId: ObjectId("..."),
  createdAt: Date
}
```

## 🚨 Troubleshooting

### **Common Issues:**

1. **FastAPI Connection Error:**
   ```
   Error: FastAPI server is unavailable
   ```
   **Solution:** Ensure FastAPI is running on port 8000

2. **File Not Found Error:**
   ```
   Error: No such file or no access
   ```
   **Solution:** Verify all 4 modality files exist with correct naming

3. **File Upload Error:**
   ```
   Error: Only .nii and .nii.gz files are allowed
   ```
   **Solution:** Ensure uploaded file has correct extension

4. **CORS Error:**
   ```
   Error: Access to XMLHttpRequest blocked by CORS
   ```
   **Solution:** FastAPI should have CORS enabled with `allow_origins=["*"]`

### **Debug Steps:**

1. **Check FastAPI Logs:**
   ```bash
   # In FastAPI terminal, look for:
   INFO: Analyzing patient: BRATS_485
   INFO: Image path: D:/mern-auth/api/dataset/imagesTs/BRATS_485_0000.nii.gz
   ```

2. **Check Express Logs:**
   ```bash
   # In Express terminal, look for:
   Calling FastAPI endpoint: http://localhost:8000/analyze
   Patient ID: BRATS_485
   ```

3. **Check MongoDB:**
   ```javascript
   // In MongoDB, verify records are saved:
   db.fastapianalyses.find().sort({createdAt: -1}).limit(1)
   ```

## 🌟 Production Considerations

### **File Storage:**
- Current setup stores files temporarily in `uploads/nifti/`
- For production, consider AWS S3 or similar cloud storage
- Update file paths in FastAPI accordingly

### **Security:**
- Add file size limits (currently 500MB)
- Validate file content, not just extensions
- Implement rate limiting for analysis requests

### **Performance:**
- Consider queuing system for long-running analyses
- Add progress tracking for file uploads
- Implement caching for repeated analyses

### **Monitoring:**
- Add logging for all API calls
- Monitor FastAPI server health
- Track analysis success/failure rates

## ✅ Success Criteria

Your integration is working correctly when:

1. ✅ FastAPI server responds to health checks
2. ✅ File path analysis returns valid results
3. ✅ File upload analysis works end-to-end
4. ✅ Results are saved to MongoDB
5. ✅ React UI displays results correctly
6. ✅ Error handling works for all failure scenarios

The integration provides a complete bridge between your MERN stack and FastAPI, enabling seamless brain tumor analysis with professional medical visualization!
