import mongoose from "mongoose";

const analysisSchema = new mongoose.Schema({
    mriUploadId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'mriUpload',
        required: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
        required: true
    },
    tumorDetected: {
        type: Boolean,
        required: true
    },
    tumorLevel: {
        type: String,
        enum: ['Low', 'Medium', 'High', 'Critical'],
        required: function() {
            return this.tumorDetected;
        }
    },
    tumorGrade: {
        type: String,
        enum: ['Grade I', 'Grade II', 'Grade III', 'Grade IV'],
        required: function() {
            return this.tumorDetected;
        }
    },
    tumorType: {
        type: String,
        required: function() {
            return this.tumorDetected;
        }
    },
    numberOfVoxels: {
        type: Number,
        required: function() {
            return this.tumorDetected;
        }
    },
    numberOfSlices: {
        type: Number,
        required: true
    },
    tumorVolume: {
        type: Number, // in cubic millimeters
        required: function() {
            return this.tumorDetected;
        }
    },
    tumorLocation: {
        x: Number,
        y: Number,
        z: Number
    },
    confidenceScore: {
        type: Number,
        min: 0,
        max: 100,
        required: true
    },
    processingTime: {
        type: Number, // in seconds
        required: true
    },
    analysisDate: {
        type: Date,
        default: Date.now
    },
    modelVersion: {
        type: String,
        default: 'v1.0-dummy'
    },
    additionalFindings: {
        type: String
    },
    recommendations: {
        type: String
    },
    results: {
        confidence: {
            enhancing_tumor: String,
            tumor_core: String,
            whole_tumor: String
        },
        enhancing_tumor: String,
        stage: {
            brain_volume: String
        },
        tumor_core: String,
        volumes_mm3: {
            brain_volume: String,
            enhancing_tumor: String,
            tumor_core: String,
            whole_tumor: String
        },
        whole_tumor: String
    }
});

const analysisModel = mongoose.models.analysis || mongoose.model('analysis', analysisSchema);

export default analysisModel;
