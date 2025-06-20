import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {type: String, required: true},
    email: {type: String, required: true, unique: true},
    password: {type: String, required: true},
    role: {
        type: String,
        enum: ['user', 'admin', 'doctor'],
        default: 'user'
    },
    specialization: {
        type: String,
        required: function() {
            return this.role === 'doctor';
        }
    },
    licenseNumber: {
        type: String,
        required: function() {
            return this.role === 'doctor';
        }
    },
    isApproved: {
        type: Boolean,
        default: function() {
            return this.role !== 'doctor';
        }
    },
    verifyOtp: {type: String, default: ''},
    verifyOtpExpireAt: {type: Number, default:0},
    isAccountVerified: {type: Boolean, default:false},
    resetOtp: {type: String, default: ''},
    resetOtpExpireAt: {type: Number, default:0},
    createdAt: {type: Date, default: Date.now},
    lastLogin: {type: Date}
})

const userModel = mongoose.models.user || mongoose.model('user',userSchema);

export default userModel;