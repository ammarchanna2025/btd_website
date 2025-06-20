import mongoose from "mongoose";

const reportSchema = new mongoose.Schema({
    analysisId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'analysis',
        required: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
        required: true
    },
    assignedDoctorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user'
    },
    reportTitle: {
        type: String,
        required: true
    },
    patientInfo: {
        name: String,
        age: Number,
        gender: {
            type: String,
            enum: ['Male', 'Female', 'Other']
        },
        patientId: String
    },
    clinicalHistory: {
        type: String
    },
    scanDetails: {
        scanType: {
            type: String,
            default: 'MRI Brain'
        },
        scanDate: {
            type: Date,
            default: Date.now
        },
        contrast: {
            type: Boolean,
            default: false
        },
        technique: String
    },
    findings: {
        type: String,
        required: true
    },
    impression: {
        type: String,
        required: true
    },
    recommendations: {
        type: String
    },
    status: {
        type: String,
        enum: ['generated', 'assigned', 'under_review', 'verified', 'rejected'],
        default: 'generated'
    },
    doctorNotes: {
        type: String
    },
    verificationDate: {
        type: Date
    },
    generatedDate: {
        type: Date,
        default: Date.now
    },
    priority: {
        type: String,
        enum: ['Low', 'Medium', 'High', 'Urgent'],
        default: 'Medium'
    },
    reportPdfPath: {
        type: String
    }
});

const reportModel = mongoose.models.report || mongoose.model('report', reportSchema);

export default reportModel;
