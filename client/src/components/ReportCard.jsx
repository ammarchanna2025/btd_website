/* eslint-disable react/prop-types */
import { useState, useContext } from 'react';
import { AppContent } from '../context/AppContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import DoctorAssignment from './DoctorAssignment';

const ReportCard = ({ report, onUpdate }) => {
    const { backendUrl } = useContext(AppContent);
    const [showAssignment, setShowAssignment] = useState(false);
    const [showDetails, setShowDetails] = useState(false);
    const [reportDetails, setReportDetails] = useState(null);
    const [downloading, setDownloading] = useState(false);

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

    const getStatusColor = (status) => {
        switch (status) {
            case 'generated': return 'bg-blue-100 text-blue-800';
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

    const formatStatus = (status) => {
        return status.split('_').map(word => 
            word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' ');
    };

    const handleViewReport = async () => {
        try {
            const response = await axios.get(`${backendUrl}/api/report/${report._id}`);
            if (response.data.success) {
                setReportDetails(response.data.report);
                setShowDetails(true);
            }
        } catch (error) {
            toast.error('Error loading report details');
            console.error('Error fetching report:', error);
        }
    };

    const handleDownloadPDF = async () => {
        try {
            setDownloading(true);

            // Get the report details
            const response = await axios.get(`${backendUrl}/api/report/${report._id}`);
            if (!response.data.success) {
                throw new Error('Failed to fetch report details');
            }

            const reportData = response.data.report;

            // Generate beautiful HTML content
            const htmlContent = generateReportHTML(reportData);

            // Create blob with HTML content
            const blob = new Blob([htmlContent], { type: 'text/html' });
            const url = URL.createObjectURL(blob);

            // Create download link
            const link = document.createElement('a');
            link.href = url;

            // Generate filename
            const filename = `${report.reportTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_report.html`;
            link.download = filename;

            // Trigger download
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            // Clean up
            URL.revokeObjectURL(url);

            toast.success('HTML report downloaded! Open the file in your browser and use Ctrl+P to save as PDF.');
        } catch (error) {
            toast.error('Error generating report. Please try again later.');
            console.error('Download error:', error);
        } finally {
            setDownloading(false);
        }
    };

    // Generate comprehensive HTML report
    const generateReportHTML = (reportData) => {
        const formatDate = (dateString) => {
            return new Date(dateString).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        };

        const formatStatus = (status) => {
            return status.split('_').map(word =>
                word.charAt(0).toUpperCase() + word.slice(1)
            ).join(' ');
        };

        return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${reportData.reportTitle}</title>
    <style>
        body {
            font-family: 'Arial', sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f9f9f9;
        }
        .header {
            text-align: center;
            border-bottom: 3px solid #2563eb;
            padding-bottom: 20px;
            margin-bottom: 30px;
            background: white;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .header h1 {
            color: #2563eb;
            margin: 0;
            font-size: 28px;
        }
        .header p {
            margin: 5px 0;
            color: #666;
        }
        .section {
            background: white;
            margin: 20px 0;
            padding: 25px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .section h2 {
            color: #2563eb;
            border-bottom: 2px solid #e5e7eb;
            padding-bottom: 10px;
            margin-top: 0;
        }
        .info-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            margin: 20px 0;
        }
        .info-item {
            padding: 15px;
            background: #f8fafc;
            border-radius: 8px;
            border-left: 4px solid #2563eb;
        }
        .info-label {
            font-weight: bold;
            color: #374151;
            display: block;
            margin-bottom: 5px;
        }
        .info-value {
            color: #6b7280;
        }
        .status {
            display: inline-block;
            padding: 8px 16px;
            border-radius: 20px;
            font-weight: bold;
            text-transform: uppercase;
            font-size: 12px;
        }
        .status.verified {
            background: #dcfce7;
            color: #166534;
        }
        .status.rejected {
            background: #fef2f2;
            color: #dc2626;
        }
        .status.generated {
            background: #dbeafe;
            color: #1d4ed8;
        }
        .status.assigned {
            background: #fef3c7;
            color: #d97706;
        }
        .status.under_review {
            background: #f3e8ff;
            color: #7c3aed;
        }
        .findings, .impression, .recommendations, .doctor-notes {
            background: #f8fafc;
            padding: 20px;
            border-radius: 8px;
            border-left: 4px solid #10b981;
            margin: 15px 0;
        }
        .doctor-notes {
            border-left-color: #f59e0b;
        }
        .analysis-results {
            background: #eff6ff;
            padding: 20px;
            border-radius: 8px;
            border: 1px solid #bfdbfe;
        }
        .tumor-detected {
            color: #dc2626;
            font-weight: bold;
        }
        .no-tumor {
            color: #059669;
            font-weight: bold;
        }
        .footer {
            text-align: center;
            margin-top: 40px;
            padding: 20px;
            background: white;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            color: #6b7280;
            font-size: 14px;
        }
        @media print {
            body { background: white; }
            .section, .header, .footer { box-shadow: none; }
        }
        .print-button {
            position: fixed;
            top: 20px;
            right: 20px;
            background: #2563eb;
            color: white;
            border: none;
            padding: 12px 24px;
            border-radius: 8px;
            cursor: pointer;
            font-size: 14px;
            font-weight: bold;
            box-shadow: 0 2px 10px rgba(0,0,0,0.2);
        }
        .print-button:hover {
            background: #1d4ed8;
        }
        @media print {
            .print-button { display: none; }
        }
    </style>
</head>
<body>
    <button class="print-button" onclick="window.print()">🖨️ Print as PDF</button>

    <div class="header">
        <h1>🧠 ${reportData.reportTitle}</h1>
        <p><strong>Generated:</strong> ${formatDate(reportData.generatedDate)}</p>
        <p><strong>Status:</strong> <span class="status ${reportData.status}">${formatStatus(reportData.status)}</span></p>
        <p><strong>Priority:</strong> ${reportData.priority || 'Standard'}</p>
    </div>

    <div class="section">
        <h2>👤 Patient Information</h2>
        <div class="info-grid">
            <div class="info-item">
                <span class="info-label">Patient Name:</span>
                <span class="info-value">${reportData.patientInfo?.name || reportData.userId?.name || 'N/A'}</span>
            </div>
            <div class="info-item">
                <span class="info-label">Email:</span>
                <span class="info-value">${reportData.userId?.email || 'N/A'}</span>
            </div>
            ${reportData.patientInfo?.age ? `
            <div class="info-item">
                <span class="info-label">Age:</span>
                <span class="info-value">${reportData.patientInfo.age} years</span>
            </div>
            ` : ''}
            ${reportData.patientInfo?.gender ? `
            <div class="info-item">
                <span class="info-label">Gender:</span>
                <span class="info-value">${reportData.patientInfo.gender}</span>
            </div>
            ` : ''}
        </div>
    </div>

    <div class="section">
        <h2>🔬 Scan Details</h2>
        <div class="info-grid">
            <div class="info-item">
                <span class="info-label">Scan Type:</span>
                <span class="info-value">${reportData.scanDetails?.scanType || 'MRI Brain'}</span>
            </div>
            <div class="info-item">
                <span class="info-label">Scan Date:</span>
                <span class="info-value">${formatDate(reportData.scanDetails?.scanDate || reportData.generatedDate)}</span>
            </div>
        </div>
    </div>

    ${reportData.analysisId ? `
    <div class="section">
        <h2>🤖 Analysis Results</h2>
        <div class="analysis-results">
            <div class="info-grid">
                <div class="info-item">
                    <span class="info-label">Tumor Detected:</span>
                    <span class="info-value ${reportData.analysisId.tumorDetected ? 'tumor-detected' : 'no-tumor'}">
                        ${reportData.analysisId.tumorDetected ? '⚠️ YES' : '✅ NO'}
                    </span>
                </div>
                <div class="info-item">
                    <span class="info-label">Confidence Score:</span>
                    <span class="info-value">${reportData.analysisId.confidenceScore}%</span>
                </div>
                ${reportData.analysisId.tumorDetected ? `
                <div class="info-item">
                    <span class="info-label">Tumor Level:</span>
                    <span class="info-value">${reportData.analysisId.tumorLevel}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Tumor Grade:</span>
                    <span class="info-value">${reportData.analysisId.tumorGrade}</span>
                </div>
                ` : ''}
            </div>
        </div>
    </div>
    ` : ''}

    <div class="section">
        <h2>🔍 Clinical Findings</h2>
        <div class="findings">
            ${reportData.findings || 'No specific findings recorded.'}
        </div>
    </div>

    <div class="section">
        <h2>💭 Clinical Impression</h2>
        <div class="impression">
            ${reportData.impression || 'No impression recorded.'}
        </div>
    </div>

    ${reportData.recommendations ? `
    <div class="section">
        <h2>📋 Recommendations</h2>
        <div class="recommendations">
            ${reportData.recommendations}
        </div>
    </div>
    ` : ''}

    ${reportData.assignedDoctorId ? `
    <div class="section">
        <h2>👨‍⚕️ Assigned Doctor</h2>
        <div class="info-grid">
            <div class="info-item">
                <span class="info-label">Doctor Name:</span>
                <span class="info-value">Dr. ${reportData.assignedDoctorId.name}</span>
            </div>
            <div class="info-item">
                <span class="info-label">Specialization:</span>
                <span class="info-value">${reportData.assignedDoctorId.specialization || 'General Medicine'}</span>
            </div>
        </div>
    </div>
    ` : ''}

    ${reportData.doctorNotes ? `
    <div class="section">
        <h2>📝 Doctor's Notes</h2>
        <div class="doctor-notes">
            ${reportData.doctorNotes}
        </div>
        ${reportData.verificationDate ? `
        <p style="margin-top: 15px; font-size: 14px; color: #6b7280;">
            <strong>Verified on:</strong> ${formatDate(reportData.verificationDate)}
        </p>
        ` : ''}
    </div>
    ` : ''}

    <div class="footer">
        <p><strong>Brain Tumor Detection System</strong></p>
        <p>This report was generated automatically by our AI-powered analysis system.</p>
        <p>For medical decisions, please consult with qualified healthcare professionals.</p>
        <p>Report ID: ${reportData._id}</p>
        <p style="margin-top: 15px; font-size: 12px;">
            <strong>Instructions:</strong> To save as PDF, press Ctrl+P (or Cmd+P on Mac) and select "Save as PDF" as destination.
        </p>
    </div>
</body>
</html>`;
    };

    return (
        <>
            <div className="card-elegant slide-in-up hover-lift group relative overflow-hidden">
                {/* Animated background gradient */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-purple-50 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                {/* Content */}
                <div className="relative z-10 p-6">
                    <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                            <div className="flex items-center mb-2">
                                <div className="w-2 h-2 bg-blue-500 rounded-full mr-3 pulse-glow"></div>
                                <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-700 transition-colors duration-300">
                                    {report.reportTitle}
                                </h3>
                            </div>
                            <p className="text-sm text-gray-500 flex items-center">
                                <svg className="w-4 h-4 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Generated on {formatDate(report.generatedDate, true)}
                            </p>
                        </div>
                        <div className="flex flex-col items-end space-y-2">
                            <span className={`status-indicator transform hover:scale-105 transition-transform duration-200 ${getStatusColor(report.status)}`}>
                                {formatStatus(report.status)}
                            </span>
                            <span className={`status-indicator bg-gradient-to-r from-blue-100 to-blue-200 text-blue-800 border border-blue-300 hover:from-blue-200 hover:to-blue-300 transition-all duration-200`}>
                                <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
                                </svg>
                                {report.priority} Priority
                            </span>
                        </div>
                    </div>

                    {/* Patient Info */}
                    <div className="mb-4 p-4 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl border border-gray-200 hover:border-blue-300 transition-all duration-300">
                        <div className="flex items-center mb-3">
                            <svg className="w-5 h-5 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            <h4 className="text-sm font-semibold text-gray-900">Patient Information</h4>
                        </div>
                        <div className="grid grid-cols-2 gap-3 text-sm">
                            <div className="flex items-center p-2 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200">
                                <span className="text-gray-500 font-medium">Name:</span>
                                <span className="ml-2 font-semibold text-gray-900">{report.patientInfo?.name || 'N/A'}</span>
                            </div>
                            <div className="flex items-center p-2 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200">
                                <span className="text-gray-500 font-medium">ID:</span>
                                <span className="ml-2 font-semibold text-gray-900">{report.patientInfo?.patientId || 'N/A'}</span>
                            </div>
                            {report.patientInfo?.age && (
                                <div className="flex items-center p-2 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200">
                                    <span className="text-gray-500 font-medium">Age:</span>
                                    <span className="ml-2 font-semibold text-gray-900">{report.patientInfo.age}</span>
                                </div>
                            )}
                            {report.patientInfo?.gender && (
                                <div className="flex items-center p-2 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200">
                                    <span className="text-gray-500 font-medium">Gender:</span>
                                    <span className="ml-2 font-semibold text-gray-900">{report.patientInfo.gender}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Doctor Assignment */}
                    {report.assignedDoctorId && (
                        <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200 hover:border-blue-300 transition-all duration-300 slide-in-left">
                            <div className="flex items-center mb-3">
                                <svg className="w-5 h-5 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                </svg>
                                <h4 className="text-sm font-semibold text-blue-900">Assigned Doctor</h4>
                            </div>
                            <div className="bg-white p-3 rounded-lg shadow-sm">
                                <p className="text-sm font-semibold text-blue-800 flex items-center">
                                    <svg className="w-4 h-4 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                    Dr. {report.assignedDoctorId.name}
                                </p>
                                <p className="text-xs text-blue-600 mt-1 flex items-center">
                                    <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M6 6V5a3 3 0 013-3h2a3 3 0 013 3v1h2a2 2 0 012 2v3.57A22.952 22.952 0 0110 13a22.95 22.95 0 01-8-1.43V8a2 2 0 012-2h2zm2-1a1 1 0 011-1h2a1 1 0 011 1v1H8V5zm1 5a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1z" clipRule="evenodd" />
                                    </svg>
                                    {report.assignedDoctorId.specialization}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Doctor Notes (if verified/rejected) */}
                    {report.doctorNotes && (
                        <div className="mb-4 p-4 bg-gradient-to-r from-amber-50 to-yellow-50 rounded-xl border border-amber-200 hover:border-amber-300 transition-all duration-300 slide-in-right">
                            <div className="flex items-center mb-3">
                                <svg className="w-5 h-5 text-amber-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                                <h4 className="text-sm font-semibold text-amber-900">Doctor Notes</h4>
                            </div>
                            <div className="bg-white p-3 rounded-lg shadow-sm">
                                <p className="text-sm text-amber-800">{report.doctorNotes}</p>
                                {report.verificationDate && (
                                    <div className="flex items-center mt-2 pt-2 border-t border-amber-200">
                                        <svg className="w-4 h-4 text-amber-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        <p className="text-xs text-amber-600">
                                            {formatStatus(report.status)} on {formatDate(report.verificationDate, true)}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-3 mt-4">
                        <button
                            onClick={handleViewReport}
                            className="btn-secondary group relative overflow-hidden"
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                            <div className="relative flex items-center">
                                <svg className="w-4 h-4 mr-2 group-hover:text-white transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                                <span className="group-hover:text-white transition-colors duration-300">View Report</span>
                            </div>
                        </button>

                        {report.status === 'generated' && (
                            <button
                                onClick={() => setShowAssignment(true)}
                                className="btn-primary group relative overflow-hidden"
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                <div className="relative flex items-center">
                                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                    <span>Assign to Doctor</span>
                                </div>
                            </button>
                        )}

                        {(report.status === 'verified' || report.status === 'rejected') && (
                            <button
                                onClick={handleDownloadPDF}
                                disabled={downloading}
                                className="btn-success group relative overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-emerald-600 to-teal-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                <div className="relative flex items-center">
                                    {downloading ? (
                                        <svg className="w-4 h-4 mr-2 spinner-elegant" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                    ) : (
                                        <svg className="w-4 h-4 mr-2 group-hover:animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                    )}
                                    <span>{downloading ? 'Generating Report...' : 'Download Report'}</span>
                                </div>
                            </button>
                        )}
                    </div>

                    {/* Quick Summary */}
                    <div className="mt-6 pt-4 border-t border-gray-200">
                        <div className="flex items-center mb-3">
                            <svg className="w-5 h-5 text-gray-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                            <h4 className="text-sm font-semibold text-gray-900">Scan Summary</h4>
                        </div>
                        <div className="grid grid-cols-2 gap-3 text-sm">
                            <div className="flex items-center p-2 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200">
                                <svg className="w-4 h-4 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                                </svg>
                                <div>
                                    <span className="text-gray-500 font-medium">Type:</span>
                                    <span className="ml-2 font-semibold text-gray-900">{report.scanDetails?.scanType || 'MRI Brain'}</span>
                                </div>
                            </div>
                            <div className="flex items-center p-2 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200">
                                <svg className="w-4 h-4 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                <div>
                                    <span className="text-gray-500 font-medium">Date:</span>
                                    <span className="ml-2 font-semibold text-gray-900">
                                        {formatDate(report.scanDetails?.scanDate || report.generatedDate)}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {report.impression && (
                            <div className="mt-4 p-3 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg border border-indigo-200">
                                <div className="flex items-center mb-2">
                                    <svg className="w-4 h-4 text-indigo-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                                    </svg>
                                    <span className="text-indigo-900 text-sm font-semibold">Clinical Impression:</span>
                                </div>
                                <p className="text-sm text-indigo-800 leading-relaxed line-clamp-3">{report.impression}</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Report Details Modal */}
            {showDetails && reportDetails && (
                <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
                    <div className="relative w-full max-w-6xl bg-white rounded-2xl shadow-elegant-lg slide-in-up">
                        {/* Modal Header */}
                        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-t-2xl">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center">
                                    <div className="w-3 h-3 bg-white rounded-full mr-3 pulse-glow"></div>
                                    <h3 className="text-xl font-bold">
                                        Report Details - {reportDetails.reportTitle}
                                    </h3>
                                </div>
                                <button
                                    onClick={() => setShowDetails(false)}
                                    className="text-white hover:text-gray-200 hover:bg-white hover:bg-opacity-20 p-2 rounded-full transition-all duration-200"
                                >
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                        </div>

                        {/* Modal Content */}
                        <div className="p-6 max-h-[80vh] overflow-y-auto">{/* Content will continue... */}

                            <div className="space-y-6">
                                {/* Report Content */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <h4 className="font-medium text-gray-900 mb-2">Patient Information</h4>
                                        <div className="space-y-1 text-sm">
                                            <p><span className="text-gray-500">Name:</span> {reportDetails.patientInfo?.name || reportDetails.userId?.name || 'N/A'}</p>
                                            <p><span className="text-gray-500">Email:</span> {reportDetails.userId?.email || 'N/A'}</p>
                                            {reportDetails.patientInfo?.age && (
                                                <p><span className="text-gray-500">Age:</span> {reportDetails.patientInfo.age}</p>
                                            )}
                                            {reportDetails.patientInfo?.gender && (
                                                <p><span className="text-gray-500">Gender:</span> {reportDetails.patientInfo.gender}</p>
                                            )}
                                        </div>
                                    </div>

                                    <div>
                                        <h4 className="font-medium text-gray-900 mb-2">Scan Details</h4>
                                        <div className="space-y-1 text-sm">
                                            <p><span className="text-gray-500">Type:</span> {reportDetails.scanDetails?.scanType || 'MRI Brain'}</p>
                                            <p><span className="text-gray-500">Date:</span> {formatDate(reportDetails.scanDetails?.scanDate || reportDetails.generatedDate)}</p>
                                            <p><span className="text-gray-500">Priority:</span> <span className={getPriorityColor(reportDetails.priority)}>{reportDetails.priority}</span></p>
                                            <p><span className="text-gray-500">Status:</span> <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(reportDetails.status)}`}>{formatStatus(reportDetails.status)}</span></p>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <h4 className="font-medium text-gray-900 mb-2">Findings</h4>
                                    <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">{reportDetails.findings || 'No findings recorded'}</p>
                                </div>

                                <div>
                                    <h4 className="font-medium text-gray-900 mb-2">Impression</h4>
                                    <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">{reportDetails.impression || 'No impression recorded'}</p>
                                </div>

                                {reportDetails.recommendations && (
                                    <div>
                                        <h4 className="font-medium text-gray-900 mb-2">Recommendations</h4>
                                        <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">{reportDetails.recommendations}</p>
                                    </div>
                                )}

                                {/* Analysis Results */}
                                {reportDetails.analysisId && (
                                    <div>
                                        <h4 className="font-medium text-gray-900 mb-2">Analysis Results</h4>
                                        <div className="bg-blue-50 p-3 rounded-lg">
                                            <div className="grid grid-cols-2 gap-2 text-sm">
                                                <div>
                                                    <span className="text-gray-500">Tumor Detected:</span>
                                                    <span className={`ml-2 font-medium ${
                                                        reportDetails.analysisId.tumorDetected ? 'text-red-600' : 'text-green-600'
                                                    }`}>
                                                        {reportDetails.analysisId.tumorDetected ? 'Yes' : 'No'}
                                                    </span>
                                                </div>
                                                <div>
                                                    <span className="text-gray-500">Confidence:</span>
                                                    <span className="ml-2 font-medium">{reportDetails.analysisId.confidenceScore}%</span>
                                                </div>
                                                {reportDetails.analysisId.tumorDetected && (
                                                    <>
                                                        <div>
                                                            <span className="text-gray-500">Level:</span>
                                                            <span className="ml-2 font-medium">{reportDetails.analysisId.tumorLevel}</span>
                                                        </div>
                                                        <div>
                                                            <span className="text-gray-500">Grade:</span>
                                                            <span className="ml-2 font-medium">{reportDetails.analysisId.tumorGrade}</span>
                                                        </div>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Doctor Information */}
                                {reportDetails.assignedDoctorId && (
                                    <div>
                                        <h4 className="font-medium text-gray-900 mb-2">Assigned Doctor</h4>
                                        <div className="bg-blue-50 p-3 rounded-lg">
                                            <p className="text-sm"><span className="text-gray-500">Name:</span> Dr. {reportDetails.assignedDoctorId.name}</p>
                                            <p className="text-sm"><span className="text-gray-500">Specialization:</span> {reportDetails.assignedDoctorId.specialization}</p>
                                        </div>
                                    </div>
                                )}

                                {/* Doctor Notes */}
                                {reportDetails.doctorNotes && (
                                    <div>
                                        <h4 className="font-medium text-gray-900 mb-2">Doctor Notes</h4>
                                        <p className="text-sm text-gray-700 bg-yellow-50 p-3 rounded-lg">{reportDetails.doctorNotes}</p>
                                        {reportDetails.verificationDate && (
                                            <p className="text-xs text-gray-500 mt-2">
                                                {formatStatus(reportDetails.status)} on {formatDate(reportDetails.verificationDate, true)}
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Doctor Assignment Modal */}
            {showAssignment && (
                <DoctorAssignment
                    reportId={report._id}
                    onClose={() => setShowAssignment(false)}
                    onSuccess={() => {
                        setShowAssignment(false);
                        onUpdate && onUpdate();
                    }}
                />
            )}
        </>
    );
};

export default ReportCard;
