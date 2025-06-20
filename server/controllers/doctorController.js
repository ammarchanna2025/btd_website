import reportModel from '../models/reportModel.js';
import userModel from '../models/userModel.js';

// Get doctor dashboard statistics
export const getDoctorDashboard = async (req, res) => {
    try {
        const doctorId = req.user._id;

        const totalAssigned = await reportModel.countDocuments({ assignedDoctorId: doctorId });
        const pendingReview = await reportModel.countDocuments({ 
            assignedDoctorId: doctorId, 
            status: { $in: ['assigned', 'under_review'] } 
        });
        const verified = await reportModel.countDocuments({ 
            assignedDoctorId: doctorId, 
            status: 'verified' 
        });
        const rejected = await reportModel.countDocuments({ 
            assignedDoctorId: doctorId, 
            status: 'rejected' 
        });

        // Recent reports assigned to doctor
        const recentReports = await reportModel.find({ assignedDoctorId: doctorId })
            .populate('userId', 'name email')
            .populate('analysisId', 'tumorDetected tumorLevel tumorGrade confidenceScore')
            .sort({ generatedDate: -1 })
            .limit(10);

        // Priority distribution
        const priorityStats = await reportModel.aggregate([
            { $match: { assignedDoctorId: doctorId } },
            { $group: { _id: '$priority', count: { $sum: 1 } } }
        ]);

        // Tumor type distribution from verified reports
        const tumorTypeStats = await reportModel.aggregate([
            { 
                $match: { 
                    assignedDoctorId: doctorId,
                    status: 'verified'
                } 
            },
            {
                $lookup: {
                    from: 'analyses',
                    localField: 'analysisId',
                    foreignField: '_id',
                    as: 'analysis'
                }
            },
            { $unwind: '$analysis' },
            { $match: { 'analysis.tumorDetected': true } },
            { $group: { _id: '$analysis.tumorType', count: { $sum: 1 } } }
        ]);

        res.json({
            success: true,
            stats: {
                totalAssigned,
                pendingReview,
                verified,
                rejected,
                priorityDistribution: priorityStats,
                tumorTypeDistribution: tumorTypeStats
            },
            recentReports
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Error fetching doctor dashboard"
        });
    }
};

// Get assigned reports with filtering
export const getAssignedReports = async (req, res) => {
    try {
        const { page = 1, limit = 10, status, priority, search } = req.query;
        const doctorId = req.user._id;

        let query = { assignedDoctorId: doctorId };
        
        if (status && status !== 'all') {
            query.status = status;
        }
        if (priority && priority !== 'all') {
            query.priority = priority;
        }

        const reports = await reportModel.find(query)
            .populate('userId', 'name email')
            .populate('analysisId')
            .sort({ generatedDate: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        // Filter by search if provided
        let filteredReports = reports;
        if (search) {
            filteredReports = reports.filter(report => 
                report.userId.name.toLowerCase().includes(search.toLowerCase()) ||
                report.userId.email.toLowerCase().includes(search.toLowerCase()) ||
                report.reportTitle.toLowerCase().includes(search.toLowerCase())
            );
        }

        const total = await reportModel.countDocuments(query);

        res.json({
            success: true,
            reports: filteredReports,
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
            message: "Error fetching assigned reports"
        });
    }
};

// Update report status (start review)
export const startReportReview = async (req, res) => {
    try {
        const { reportId } = req.params;

        const report = await reportModel.findOne({
            _id: reportId,
            assignedDoctorId: req.user._id
        });

        if (!report) {
            return res.status(404).json({
                success: false,
                message: "Report not found or not assigned to you"
            });
        }

        if (report.status !== 'assigned') {
            return res.status(400).json({
                success: false,
                message: "Report is not in assigned status"
            });
        }

        report.status = 'under_review';
        await report.save();

        res.json({
            success: true,
            message: "Report review started"
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Error starting report review"
        });
    }
};

// Get available doctors for assignment
export const getAvailableDoctors = async (req, res) => {
    try {
        const doctors = await userModel.find({
            role: 'doctor',
            isApproved: true
        }).select('name email specialization');

        // Get workload for each doctor
        const doctorsWithWorkload = await Promise.all(
            doctors.map(async (doctor) => {
                const assignedReports = await reportModel.countDocuments({
                    assignedDoctorId: doctor._id,
                    status: { $in: ['assigned', 'under_review'] }
                });

                return {
                    ...doctor.toObject(),
                    currentWorkload: assignedReports
                };
            })
        );

        // Sort by workload (ascending)
        doctorsWithWorkload.sort((a, b) => a.currentWorkload - b.currentWorkload);

        res.json({
            success: true,
            doctors: doctorsWithWorkload
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Error fetching available doctors"
        });
    }
};

// Get doctor's performance analytics
export const getDoctorAnalytics = async (req, res) => {
    try {
        const { period = '30' } = req.query; // days
        const doctorId = req.user._id;
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - parseInt(period));

        // Verification trends
        const verificationTrends = await reportModel.aggregate([
            { 
                $match: { 
                    assignedDoctorId: doctorId,
                    verificationDate: { $gte: startDate }
                } 
            },
            {
                $group: {
                    _id: { 
                        $dateToString: { format: "%Y-%m-%d", date: "$verificationDate" }
                    },
                    verified: {
                        $sum: { $cond: [{ $eq: ["$status", "verified"] }, 1, 0] }
                    },
                    rejected: {
                        $sum: { $cond: [{ $eq: ["$status", "rejected"] }, 1, 0] }
                    }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        // Average review time
        const avgReviewTime = await reportModel.aggregate([
            { 
                $match: { 
                    assignedDoctorId: doctorId,
                    verificationDate: { $exists: true }
                } 
            },
            {
                $project: {
                    reviewTime: {
                        $divide: [
                            { $subtract: ["$verificationDate", "$generatedDate"] },
                            1000 * 60 * 60 // Convert to hours
                        ]
                    }
                }
            },
            {
                $group: {
                    _id: null,
                    avgReviewTime: { $avg: "$reviewTime" }
                }
            }
        ]);

        // Case complexity distribution
        const complexityDistribution = await reportModel.aggregate([
            { $match: { assignedDoctorId: doctorId } },
            {
                $lookup: {
                    from: 'analyses',
                    localField: 'analysisId',
                    foreignField: '_id',
                    as: 'analysis'
                }
            },
            { $unwind: '$analysis' },
            {
                $group: {
                    _id: '$analysis.tumorLevel',
                    count: { $sum: 1 }
                }
            }
        ]);

        res.json({
            success: true,
            analytics: {
                verificationTrends,
                averageReviewTime: avgReviewTime[0]?.avgReviewTime || 0,
                complexityDistribution
            }
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Error fetching doctor analytics"
        });
    }
};
