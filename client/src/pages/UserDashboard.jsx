import { useState, useEffect, useContext } from 'react';
import { AppContent } from '../context/AppContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import Navbar from '../components/Navbar';
import ImageUpload from '../components/ImageUpload';
import AnalysisResults from '../components/AnalysisResults';
import ReportCard from '../components/ReportCard';

const UserDashboard = () => {
    const { backendUrl, userData } = useContext(AppContent);
    const [uploads, setUploads] = useState([]);
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('upload');

    useEffect(() => {
        fetchUserData();
    }, []);

    const fetchUserData = async () => {
        try {
            setLoading(true);
            
            // Fetch uploads
            const uploadsResponse = await axios.get(`${backendUrl}/api/upload/user`);
            if (uploadsResponse.data.success) {
                setUploads(uploadsResponse.data.uploads);
            }

            // Fetch reports
            const reportsResponse = await axios.get(`${backendUrl}/api/report/user/all`);
            if (reportsResponse.data.success) {
                setReports(reportsResponse.data.reports);
            }

        } catch (error) {
            toast.error('Error fetching data');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleUploadSuccess = () => {
        fetchUserData();
        setActiveTab('history');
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
                {/* Account Verification Notice */}
                {userData && !userData.isAccountVerified && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                        <div className="flex">
                            <div className="flex-shrink-0">
                                <svg className="h-5 w-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <div className="ml-3">
                                <h3 className="text-sm font-medium text-yellow-800">
                                    Account Verification Pending
                                </h3>
                                <div className="mt-2 text-sm text-yellow-700">
                                    <p>
                                        Your account is not yet verified. You can still use all features, but we recommend verifying your email for enhanced security.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Welcome Section */}
                <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                        Welcome back, {userData?.name}!
                    </h1>
                    <p className="text-gray-600">
                        Upload your MRI scans for AI-powered brain tumor analysis
                    </p>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white rounded-lg shadow-sm p-6">
                        <div className="flex items-center">
                            <div className="p-3 rounded-full bg-blue-100 text-blue-600">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                </svg>
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600">Total Uploads</p>
                                <p className="text-2xl font-bold text-gray-900">{uploads.length}</p>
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
                                <p className="text-sm font-medium text-gray-600">Analyzed</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {uploads.filter(u => u.status === 'analyzed').length}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow-sm p-6">
                        <div className="flex items-center">
                            <div className="p-3 rounded-full bg-purple-100 text-purple-600">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600">Reports</p>
                                <p className="text-2xl font-bold text-gray-900">{reports.length}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tab Navigation */}
                <div className="bg-white rounded-lg shadow-sm mb-8">
                    <div className="border-b border-gray-200">
                        <nav className="-mb-px flex space-x-8 px-6">
                            <button
                                onClick={() => setActiveTab('upload')}
                                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                                    activeTab === 'upload'
                                        ? 'border-blue-500 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                            >
                                Upload MRI
                            </button>
                            <button
                                onClick={() => setActiveTab('history')}
                                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                                    activeTab === 'history'
                                        ? 'border-blue-500 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                            >
                                Upload History
                            </button>
                            <button
                                onClick={() => setActiveTab('reports')}
                                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                                    activeTab === 'reports'
                                        ? 'border-blue-500 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                            >
                                My Reports
                            </button>
                        </nav>
                    </div>

                    <div className="p-6">
                        {activeTab === 'upload' && (
                            <ImageUpload onUploadSuccess={handleUploadSuccess} />
                        )}

                        {activeTab === 'history' && (
                            <div className="space-y-4">
                                <h3 className="text-lg font-medium text-gray-900 mb-4">Upload History</h3>
                                {uploads.length === 0 ? (
                                    <p className="text-gray-500 text-center py-8">No uploads yet</p>
                                ) : (
                                    uploads.map((upload) => (
                                        <AnalysisResults 
                                            key={upload._id} 
                                            upload={upload} 
                                            onUpdate={fetchUserData}
                                        />
                                    ))
                                )}
                            </div>
                        )}

                        {activeTab === 'reports' && (
                            <div className="space-y-4">
                                <h3 className="text-lg font-medium text-gray-900 mb-4">My Reports</h3>
                                {reports.length === 0 ? (
                                    <p className="text-gray-500 text-center py-8">No reports generated yet</p>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {reports.map((report) => (
                                            <ReportCard 
                                                key={report._id} 
                                                report={report} 
                                                onUpdate={fetchUserData}
                                            />
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserDashboard;
