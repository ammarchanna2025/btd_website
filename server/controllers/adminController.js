import userModel from '../models/userModel.js';
import mriUploadModel from '../models/mriUploadModel.js';
import analysisModel from '../models/analysisModel.js';
import reportModel from '../models/reportModel.js';
import fastapiAnalysisModel from '../models/fastapiAnalysisModel.js';

// Get admin dashboard statistics
export const getDashboardStats = async (req, res) => {
    try {
        const totalUsers = await userModel.countDocuments({ role: 'user' });
        const totalDoctors = await userModel.countDocuments({ role: 'doctor' });
        const approvedDoctors = await userModel.countDocuments({ role: 'doctor', isApproved: true });
        const pendingDoctors = await userModel.countDocuments({ role: 'doctor', isApproved: false });
        
        const totalUploads = await mriUploadModel.countDocuments();
        const totalAnalyses = await analysisModel.countDocuments();
        const totalReports = await reportModel.countDocuments();

        const reportsVerified = await reportModel.countDocuments({ status: 'verified' });
        const reportsPending = await reportModel.countDocuments({ status: { $in: ['generated', 'assigned', 'under_review'] } });

        // Flask API Analysis Statistics
        const totalFlaskAnalyses = await fastapiAnalysisModel.countDocuments();
        const flaskAnalysesToday = await fastapiAnalysisModel.countDocuments({
            createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) }
        });
        
        // Recent activity
        const recentUploads = await mriUploadModel.find()
            .populate('userId', 'name email')
            .sort({ uploadDate: -1 })
            .limit(10);

        const recentReports = await reportModel.find()
            .populate('userId', 'name email')
            .populate('assignedDoctorId', 'name specialization')
            .sort({ generatedDate: -1 })
            .limit(10);

        // Tumor detection statistics
        const tumorDetected = await analysisModel.countDocuments({ tumorDetected: true });
        const noTumorDetected = await analysisModel.countDocuments({ tumorDetected: false });

        // Tumor level distribution
        const tumorLevelStats = await analysisModel.aggregate([
            { $match: { tumorDetected: true } },
            { $group: { _id: '$tumorLevel', count: { $sum: 1 } } }
        ]);

        res.json({
            success: true,
            stats: {
                users: {
                    total: totalUsers,
                    doctors: totalDoctors,
                    approvedDoctors,
                    pendingDoctors
                },
                uploads: {
                    total: totalUploads,
                    analyzed: totalAnalyses
                },
                reports: {
                    total: totalReports,
                    verified: reportsVerified,
                    pending: reportsPending
                },
                analysis: {
                    tumorDetected,
                    noTumorDetected,
                    tumorLevelDistribution: tumorLevelStats
                },
                flaskAnalysis: {
                    total: totalFlaskAnalyses,
                    today: flaskAnalysesToday
                }
            },
            recentActivity: {
                uploads: recentUploads,
                reports: recentReports
            }
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Error fetching dashboard statistics"
        });
    }
};

// Get all users
export const getAllUsers = async (req, res) => {
    try {
        const { page = 1, limit = 10, role, search } = req.query;
        
        let query = {};
        if (role && role !== 'all') {
            query.role = role;
        }
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }

        const users = await userModel.find(query)
            .select('-password -verifyOtp -resetOtp')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await userModel.countDocuments(query);

        res.json({
            success: true,
            users,
            pagination: {
                current: page,
                pages: Math.ceil(total / limit),
                total
            }
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Error fetching users"
        });
    }
};

// Approve/reject doctor
export const updateDoctorStatus = async (req, res) => {
    try {
        const { doctorId } = req.params;
        const { isApproved } = req.body;

        console.log('Doctor status update request:', {
            doctorId,
            isApproved,
            requestUser: req.user?.email,
            userRole: req.user?.role
        });

        // Validate input
        if (!doctorId) {
            return res.status(400).json({
                success: false,
                message: "Doctor ID is required"
            });
        }

        if (typeof isApproved !== 'boolean') {
            return res.status(400).json({
                success: false,
                message: "isApproved must be a boolean value"
            });
        }

        const doctor = await userModel.findOne({
            _id: doctorId,
            role: 'doctor'
        });

        console.log('Doctor found:', doctor ? {
            id: doctor._id,
            name: doctor.name,
            email: doctor.email,
            currentStatus: doctor.isApproved
        } : 'Not found');

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: "Doctor not found"
            });
        }

        const oldStatus = doctor.isApproved;
        doctor.isApproved = isApproved;
        await doctor.save();

        console.log('Doctor status updated:', {
            doctorId,
            oldStatus,
            newStatus: isApproved
        });

        res.json({
            success: true,
            message: `Doctor ${isApproved ? 'approved' : 'rejected'} successfully`,
            doctor: {
                id: doctor._id,
                name: doctor.name,
                email: doctor.email,
                isApproved: doctor.isApproved
            }
        });

    } catch (error) {
        console.error('Error updating doctor status:', error);
        res.status(500).json({
            success: false,
            message: "Error updating doctor status",
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Delete user
export const deleteUser = async (req, res) => {
    try {
        const { userId } = req.params;

        console.log('Delete user request:', {
            userId,
            requestUser: req.user?.email,
            userRole: req.user?.role
        });

        // Validate input
        if (!userId) {
            return res.status(400).json({
                success: false,
                message: "User ID is required"
            });
        }

        // Find the user to delete
        const user = await userModel.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Prevent admin from deleting themselves
        if (user._id.toString() === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                message: "You cannot delete your own account"
            });
        }

        // Prevent deleting other admins (optional security measure)
        if (user.role === 'admin') {
            return res.status(400).json({
                success: false,
                message: "Cannot delete admin accounts"
            });
        }

        // Delete the user
        await userModel.findByIdAndDelete(userId);

        console.log('User deleted successfully:', {
            deletedUserId: userId,
            deletedUserName: user.name,
            deletedUserEmail: user.email,
            deletedUserRole: user.role
        });

        res.json({
            success: true,
            message: `${user.role.charAt(0).toUpperCase() + user.role.slice(1)} "${user.name}" deleted successfully`
        });

    } catch (error) {
        console.error('Error deleting user:', error);
        res.status(500).json({
            success: false,
            message: "Error deleting user",
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Get all reports for admin
export const getAllReports = async (req, res) => {
    try {
        const { page = 1, limit = 10, status, priority } = req.query;
        
        let query = {};
        if (status && status !== 'all') {
            query.status = status;
        }
        if (priority && priority !== 'all') {
            query.priority = priority;
        }

        const reports = await reportModel.find(query)
            .populate('userId', 'name email')
            .populate('assignedDoctorId', 'name specialization')
            .populate('analysisId', 'tumorDetected tumorLevel tumorGrade confidenceScore')
            .sort({ generatedDate: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await reportModel.countDocuments(query);

        res.json({
            success: true,
            reports,
            pagination: {
                current: page,
                pages: Math.ceil(total / limit),
                total
            }
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Error fetching reports"
        });
    }
};

// Get system analytics
export const getAnalytics = async (req, res) => {
    try {
        const { period = '30' } = req.query; // days
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - parseInt(period));

        // Upload trends
        const uploadTrends = await mriUploadModel.aggregate([
            { $match: { uploadDate: { $gte: startDate } } },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$uploadDate" } },
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        // Analysis results distribution
        const analysisDistribution = await analysisModel.aggregate([
            {
                $group: {
                    _id: {
                        detected: "$tumorDetected",
                        level: "$tumorLevel"
                    },
                    count: { $sum: 1 }
                }
            }
        ]);

        // Doctor performance
        const doctorPerformance = await reportModel.aggregate([
            { $match: { assignedDoctorId: { $exists: true } } },
            {
                $group: {
                    _id: "$assignedDoctorId",
                    totalReports: { $sum: 1 },
                    verifiedReports: {
                        $sum: { $cond: [{ $eq: ["$status", "verified"] }, 1, 0] }
                    }
                }
            },
            {
                $lookup: {
                    from: "users",
                    localField: "_id",
                    foreignField: "_id",
                    as: "doctor"
                }
            },
            { $unwind: "$doctor" },
            {
                $project: {
                    name: "$doctor.name",
                    specialization: "$doctor.specialization",
                    totalReports: 1,
                    verifiedReports: 1,
                    verificationRate: {
                        $multiply: [
                            { $divide: ["$verifiedReports", "$totalReports"] },
                            100
                        ]
                    }
                }
            }
        ]);

        res.json({
            success: true,
            analytics: {
                uploadTrends,
                analysisDistribution,
                doctorPerformance
            }
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Error fetching analytics"
        });
    }
};

// Temporary endpoint to fix existing doctors verification status
export const fixDoctorVerification = async (req, res) => {
    try {
        console.log('🔧 Admin: Fixing doctor verification status...');

        // Find all unverified doctors
        const unverifiedDoctors = await userModel.find({
            role: 'doctor',
            isAccountVerified: false
        });

        console.log(`Found ${unverifiedDoctors.length} unverified doctors`);

        if (unverifiedDoctors.length === 0) {
            return res.json({
                success: true,
                message: "All doctors are already verified",
                updated: 0
            });
        }

        // Update all unverified doctors to be verified
        const result = await userModel.updateMany(
            { role: 'doctor', isAccountVerified: false },
            { $set: { isAccountVerified: true } }
        );

        console.log(`Updated ${result.modifiedCount} doctors to be verified`);

        res.json({
            success: true,
            message: `Updated ${result.modifiedCount} doctors to be verified`,
            updated: result.modifiedCount
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Error fixing doctor verification"
        });
    }
};

// Get all Flask API analyses for admin
export const getAllFlaskAnalyses = async (req, res) => {
    try {
        console.log('🔍 Admin: Fetching Flask API analyses...');
        const { page = 1, limit = 10, patient_id } = req.query;

        let query = {};
        if (patient_id && patient_id !== 'all') {
            query.patient_id = { $regex: patient_id, $options: 'i' };
        }

        console.log('📊 Query:', query);

        const analyses = await fastapiAnalysisModel.find(query)
            .populate('userId', 'name email')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await fastapiAnalysisModel.countDocuments(query);

        console.log(`✅ Found ${analyses.length} analyses (total: ${total})`);
        console.log('📋 Sample analysis:', analyses[0] ? {
            id: analyses[0]._id,
            patient_id: analyses[0].patient_id,
            user: analyses[0].userId?.name
        } : 'No analyses found');

        res.json({
            success: true,
            analyses,
            pagination: {
                current: page,
                pages: Math.ceil(total / limit),
                total
            }
        });

    } catch (error) {
        console.error('❌ Error fetching Flask API analyses:', error);
        res.status(500).json({
            success: false,
            message: "Error fetching Flask API analyses",
            error: error.message
        });
    }
};
