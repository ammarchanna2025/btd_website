import mongoose from "mongoose";

const mriUploadSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
        required: true
    },
    fileName: {
        type: String,
        required: true
    },
    originalName: {
        type: String,
        required: true
    },
    filePath: {
        type: String,
        required: true
    },
    fileSize: {
        type: Number,
        required: true
    },
    mimeType: {
        type: String,
        required: true
    },
    fileFormat: {
        type: String,
        enum: ['JPEG', 'PNG', 'TIFF', 'DICOM', 'NIFTI'],
        default: function() {
            const fileName = this.originalName?.toLowerCase() || '';
            if (fileName.endsWith('.dcm')) return 'DICOM';
            if (fileName.endsWith('.nii') || fileName.endsWith('.nii.gz')) return 'NIFTI';
            if (fileName.endsWith('.tiff') || fileName.endsWith('.tif')) return 'TIFF';
            if (fileName.endsWith('.png')) return 'PNG';
            if (fileName.endsWith('.jpg') || fileName.endsWith('.jpeg')) return 'JPEG';
            return 'UNKNOWN';
        }
    },
    uploadDate: {
        type: Date,
        default: Date.now
    },
    status: {
        type: String,
        enum: ['uploaded', 'processing', 'analyzed', 'error'],
        default: 'uploaded'
    },
    analysisId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'analysis'
    },
    reportId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'report'
    }
});

const mriUploadModel = mongoose.models.mriUpload || mongoose.model('mriUpload', mriUploadSchema);

export default mriUploadModel;
