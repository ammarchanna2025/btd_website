import { useState, useEffect, useContext } from 'react';
import { AppContent } from '../context/AppContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import Navbar from '../components/Navbar';

const DoctorDashboard = () => {
    const { backendUrl, userData } = useContext(AppContent);
    const [stats, setStats] = useState(null);
    const [reports, setReports] = useState([]);
    const [selectedReport, setSelectedReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');
    const [statusFilter, setStatusFilter] = useState('all');
    const [verificationNotes, setVerificationNotes] = useState('');
    const [verifying, setVerifying] = useState(false);

    // Simple date formatting function
    const formatDate = (dateString, includeTime = false) => {
        try {
            const date = new Date(dateString);
            if (isNaN(date.getTime())) return 'Invalid Date';

            const options = {
                year: 'numeric',
                month: 'short',
                day: '2-digit'
            };

            if (includeTime) {
                options.hour = '2-digit';
                options.minute = '2-digit';
            }

            return date.toLocaleDateString('en-US', options);
        } catch (error) {
            return 'Invalid Date';
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);

            // Fetch dashboard stats
            const statsResponse = await axios.get(`${backendUrl}/api/doctor/dashboard`);
            if (statsResponse.data.success) {
                setStats(statsResponse.data.stats);
            }

            // Fetch assigned reports
            const reportsResponse = await axios.get(`${backendUrl}/api/doctor/reports`);
            if (reportsResponse.data.success) {
                setReports(reportsResponse.data.reports);
            }

        } catch (error) {
            toast.error('Error fetching dashboard data');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleStartReview = async (reportId) => {
        try {
            const response = await axios.put(`${backendUrl}/api/doctor/reports/${reportId}/start-review`);
            if (response.data.success) {
                toast.success('Report review started');
                fetchDashboardData();
            }
        } catch (error) {
            toast.error('Error starting review');
        }
    };

    const handleVerifyReport = async (reportId, status) => {
        if (!verificationNotes.trim()) {
            toast.error('Please add verification notes');
            return;
        }

        try {
            setVerifying(true);
            const response = await axios.put(`${backendUrl}/api/report/verify/${reportId}`, {
                status,
                doctorNotes: verificationNotes
            });

            if (response.data.success) {
                toast.success(`Report ${status} successfully`);
                setSelectedReport(null);
                setVerificationNotes('');
                fetchDashboardData();
            }
        } catch (error) {
            toast.error('Error updating report');
        } finally {
            setVerifying(false);
        }
    };

    const filteredReports = reports.filter(report => {
        if (statusFilter === 'all') return true;
        return report.status === statusFilter;
    });

    const getStatusColor = (status) => {
        switch (status) {
            case 'assigned': return 'bg-yellow-100 text-yellow-800';
            case 'under_review': return 'bg-purple-100 text-purple-800';
            case 'verified': return 'bg-green-100 text-green-800';
            case 'rejected': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'Low': return 'text-green-600';
            case 'Medium': return 'text-yellow-600';
            case 'High': return 'text-orange-600';
            case 'Urgent': return 'text-red-600';
            default: return 'text-gray-600';
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Navbar />
                <div className="flex justify-center items-center h-96">
                    <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                        Doctor Dashboard
                    </h1>
                    <p className="text-gray-600">
                        Welcome back, Dr. {userData?.name}! Review and verify patient reports.
                    </p>
                </div>

                {/* Stats Cards */}
                {stats && (
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                        <div className="bg-white rounded-lg shadow-sm p-6">
                            <div className="flex items-center">
                                <div className="p-3 rounded-full bg-blue-100 text-blue-600">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-gray-600">Total Assigned</p>
                                    <p className="text-2xl font-bold text-gray-900">{stats.totalAssigned}</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-lg shadow-sm p-6">
                            <div className="flex items-center">
                                <div className="p-3 rounded-full bg-yellow-100 text-yellow-600">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-gray-600">Pending Review</p>
                                    <p className="text-2xl font-bold text-gray-900">{stats.pendingReview}</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-lg shadow-sm p-6">
                            <div className="flex items-center">
                                <div className="p-3 rounded-full bg-green-100 text-green-600">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-gray-600">Verified</p>
                                    <p className="text-2xl font-bold text-gray-900">{stats.verified}</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-lg shadow-sm p-6">
                            <div className="flex items-center">
                                <div className="p-3 rounded-full bg-red-100 text-red-600">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-gray-600">Rejected</p>
                                    <p className="text-2xl font-bold text-gray-900">{stats.rejected}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Tab Navigation */}
                <div className="bg-white rounded-lg shadow-sm mb-8">
                    <div className="border-b border-gray-200">
                        <nav className="-mb-px flex space-x-8 px-6">
                            <button
                                onClick={() => setActiveTab('overview')}
                                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                                    activeTab === 'overview'
                                        ? 'border-blue-500 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                            >
                                Overview
                            </button>
                            <button
                                onClick={() => setActiveTab('reports')}
                                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                                    activeTab === 'reports'
                                        ? 'border-blue-500 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                            >
                                Assigned Reports
                            </button>
                        </nav>
                    </div>

                    <div className="p-6">
                        {activeTab === 'overview' && stats && (
                            <div className="space-y-6">
                                {/* Recent Reports */}
                                <div>
                                    <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Reports</h3>
                                    <div className="space-y-4">
                                        {stats.recentReports && stats.recentReports.slice(0, 5).map((report) => (
                                            <div key={report._id} className="border border-gray-200 rounded-lg p-4">
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <h4 className="font-medium text-gray-900">{report.reportTitle}</h4>
                                                        <p className="text-sm text-gray-600">Patient: {report.userId?.name || 'Unknown'}</p>
                                                        <p className="text-sm text-gray-500">
                                                            Generated: {formatDate(report.generatedDate, true)}
                                                        </p>
                                                    </div>
                                                    <div className="flex flex-col items-end space-y-2">
                                                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(report.status)}`}>
                                                            {report.status.replace('_', ' ')}
                                                        </span>
                                                        <span className={`text-xs font-medium ${getPriorityColor(report.priority)}`}>
                                                            {report.priority} Priority
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'reports' && (
                            <div className="space-y-6">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-lg font-medium text-gray-900">Assigned Reports</h3>
                                    <select
                                        value={statusFilter}
                                        onChange={(e) => setStatusFilter(e.target.value)}
                                        className="px-3 py-2 border border-gray-300 rounded-md"
                                    >
                                        <option value="all">All Reports</option>
                                        <option value="assigned">Assigned</option>
                                        <option value="under_review">Under Review</option>
                                        <option value="verified">Verified</option>
                                        <option value="rejected">Rejected</option>
                                    </select>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    {filteredReports.map((report) => (
                                        <div key={report._id} className="bg-white border border-gray-200 rounded-lg p-6">
                                            <div className="flex justify-between items-start mb-4">
                                                <div>
                                                    <h4 className="font-medium text-gray-900 mb-1">{report.reportTitle}</h4>
                                                    <p className="text-sm text-gray-600">Patient: {report.userId?.name || 'Unknown'}</p>
                                                    <p className="text-sm text-gray-500">
                                                        Generated: {formatDate(report.generatedDate)}
                                                    </p>
                                                </div>
                                                <div className="flex flex-col items-end space-y-2">
                                                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(report.status)}`}>
                                                        {report.status.replace('_', ' ')}
                                                    </span>
                                                    <span className={`text-xs font-medium ${getPriorityColor(report.priority)}`}>
                                                        {report.priority} Priority
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Analysis Summary */}
                                            {report.analysisId && (
                                                <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                                                    <h5 className="text-sm font-medium text-gray-900 mb-2">Analysis Summary</h5>
                                                    <div className="grid grid-cols-2 gap-2 text-sm">
                                                        <div>
                                                            <span className="text-gray-500">Tumor Detected:</span>
                                                            <span className={`ml-2 font-medium ${
                                                                report.analysisId.tumorDetected ? 'text-red-600' : 'text-green-600'
                                                            }`}>
                                                                {report.analysisId.tumorDetected ? 'Yes' : 'No'}
                                                            </span>
                                                        </div>
                                                        <div>
                                                            <span className="text-gray-500">Confidence:</span>
                                                            <span className="ml-2 font-medium">{report.analysisId.confidenceScore}%</span>
                                                        </div>
                                                        {report.analysisId.tumorDetected && (
                                                            <>
                                                                <div>
                                                                    <span className="text-gray-500">Level:</span>
                                                                    <span className="ml-2 font-medium">{report.analysisId.tumorLevel}</span>
                                                                </div>
                                                                <div>
                                                                    <span className="text-gray-500">Grade:</span>
                                                                    <span className="ml-2 font-medium">{report.analysisId.tumorGrade}</span>
                                                                </div>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Action Buttons */}
                                            <div className="flex space-x-2">
                                                <button
                                                    onClick={() => setSelectedReport(report)}
                                                    className="flex-1 px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                                                >
                                                    View Details
                                                </button>
                                                
                                                {report.status === 'assigned' && (
                                                    <button
                                                        onClick={() => handleStartReview(report._id)}
                                                        className="flex-1 px-3 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                                                    >
                                                        Start Review
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {filteredReports.length === 0 && (
                                    <div className="text-center py-8">
                                        <p className="text-gray-500">No reports found for the selected filter.</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Report Details Modal */}
            {selectedReport && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                    <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
                        <div className="mt-3">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-medium text-gray-900">
                                    Report Details
                                </h3>
                                <button
                                    onClick={() => setSelectedReport(null)}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>

                            <div className="space-y-6">
                                {/* Report Content */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <h4 className="font-medium text-gray-900 mb-2">Patient Information</h4>
                                        <div className="space-y-1 text-sm">
                                            <p><span className="text-gray-500">Name:</span> {selectedReport.patientInfo?.name || selectedReport.userId.name}</p>
                                            <p><span className="text-gray-500">Email:</span> {selectedReport.userId.email}</p>
                                            {selectedReport.patientInfo?.age && (
                                                <p><span className="text-gray-500">Age:</span> {selectedReport.patientInfo.age}</p>
                                            )}
                                        </div>
                                    </div>

                                    <div>
                                        <h4 className="font-medium text-gray-900 mb-2">Scan Details</h4>
                                        <div className="space-y-1 text-sm">
                                            <p><span className="text-gray-500">Type:</span> {selectedReport.scanDetails?.scanType || 'MRI Brain'}</p>
                                            <p><span className="text-gray-500">Date:</span> {formatDate(selectedReport.scanDetails?.scanDate || selectedReport.generatedDate)}</p>
                                            <p><span className="text-gray-500">Priority:</span> <span className={getPriorityColor(selectedReport.priority)}>{selectedReport.priority}</span></p>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <h4 className="font-medium text-gray-900 mb-2">Findings</h4>
                                    <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">{selectedReport.findings}</p>
                                </div>

                                <div>
                                    <h4 className="font-medium text-gray-900 mb-2">Impression</h4>
                                    <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">{selectedReport.impression}</p>
                                </div>

                                {selectedReport.recommendations && (
                                    <div>
                                        <h4 className="font-medium text-gray-900 mb-2">Recommendations</h4>
                                        <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">{selectedReport.recommendations}</p>
                                    </div>
                                )}

                                {/* Verification Section */}
                                {(selectedReport.status === 'under_review' || selectedReport.status === 'assigned') && (
                                    <div className="border-t pt-6">
                                        <h4 className="font-medium text-gray-900 mb-4">Verification</h4>
                                        <div className="space-y-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Verification Notes
                                                </label>
                                                <textarea
                                                    value={verificationNotes}
                                                    onChange={(e) => setVerificationNotes(e.target.value)}
                                                    rows={4}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                                    placeholder="Add your professional notes and observations..."
                                                />
                                            </div>

                                            <div className="flex space-x-3">
                                                <button
                                                    onClick={() => handleVerifyReport(selectedReport._id, 'verified')}
                                                    disabled={verifying}
                                                    className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
                                                >
                                                    {verifying ? 'Processing...' : 'Verify Report'}
                                                </button>
                                                <button
                                                    onClick={() => handleVerifyReport(selectedReport._id, 'rejected')}
                                                    disabled={verifying}
                                                    className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50"
                                                >
                                                    {verifying ? 'Processing...' : 'Reject Report'}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Doctor Notes (if already verified/rejected) */}
                                {selectedReport.doctorNotes && (
                                    <div className="border-t pt-6">
                                        <h4 className="font-medium text-gray-900 mb-2">Doctor Notes</h4>
                                        <p className="text-sm text-gray-700 bg-yellow-50 p-3 rounded-lg">{selectedReport.doctorNotes}</p>
                                        {selectedReport.verificationDate && (
                                            <p className="text-xs text-gray-500 mt-2">
                                                {selectedReport.status.charAt(0).toUpperCase() + selectedReport.status.slice(1)} on {formatDate(selectedReport.verificationDate, true)}
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DoctorDashboard;
