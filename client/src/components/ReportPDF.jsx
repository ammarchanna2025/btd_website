import React from 'react';
import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';

// Create styles for the PDF
const styles = StyleSheet.create({
    page: {
        flexDirection: 'column',
        backgroundColor: '#FFFFFF',
        padding: 30,
        fontFamily: 'Helvetica',
    },
    header: {
        marginBottom: 20,
        textAlign: 'center',
        borderBottomWidth: 3,
        borderBottomColor: '#2563eb',
        paddingBottom: 15,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#2563eb',
        marginBottom: 10,
    },
    subtitle: {
        fontSize: 12,
        color: '#666666',
        marginBottom: 5,
    },
    section: {
        marginBottom: 20,
        padding: 15,
        borderWidth: 1,
        borderColor: '#e5e7eb',
        borderRadius: 5,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#2563eb',
        marginBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#e5e7eb',
        paddingBottom: 5,
    },
    row: {
        flexDirection: 'row',
        marginBottom: 8,
    },
    label: {
        fontSize: 11,
        fontWeight: 'bold',
        color: '#374151',
        width: '30%',
    },
    value: {
        fontSize: 11,
        color: '#6b7280',
        width: '70%',
    },
    contentBox: {
        backgroundColor: '#f8fafc',
        padding: 12,
        borderRadius: 5,
        borderLeftWidth: 4,
        borderLeftColor: '#10b981',
        marginTop: 8,
    },
    contentText: {
        fontSize: 11,
        lineHeight: 1.5,
        color: '#374151',
    },
    analysisBox: {
        backgroundColor: '#eff6ff',
        padding: 12,
        borderRadius: 5,
        borderWidth: 1,
        borderColor: '#bfdbfe',
        marginTop: 8,
    },
    statusBadge: {
        display: 'inline-block',
        padding: '4 8',
        borderRadius: 10,
        fontSize: 10,
        fontWeight: 'bold',
        textTransform: 'uppercase',
    },
    statusVerified: {
        backgroundColor: '#dcfce7',
        color: '#166534',
    },
    statusRejected: {
        backgroundColor: '#fef2f2',
        color: '#dc2626',
    },
    statusGenerated: {
        backgroundColor: '#dbeafe',
        color: '#1d4ed8',
    },
    tumorDetected: {
        color: '#dc2626',
        fontWeight: 'bold',
    },
    noTumor: {
        color: '#059669',
        fontWeight: 'bold',
    },
    footer: {
        position: 'absolute',
        bottom: 30,
        left: 30,
        right: 30,
        textAlign: 'center',
        borderTopWidth: 1,
        borderTopColor: '#e5e7eb',
        paddingTop: 15,
    },
    footerText: {
        fontSize: 10,
        color: '#6b7280',
        marginBottom: 3,
    },
});

// Helper function to format dates
const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

// Helper function to format status
const formatStatus = (status) => {
    return status.split('_').map(word => 
        word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
};

// Main PDF Document Component
const ReportPDF = ({ reportData }) => (
    <Document>
        <Page size="A4" style={styles.page}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.title}>🧠 Medical Report</Text>
                <Text style={styles.subtitle}>{reportData.reportTitle}</Text>
                <Text style={styles.subtitle}>Generated: {formatDate(reportData.generatedDate)}</Text>
                <Text style={styles.subtitle}>Status: {formatStatus(reportData.status)}</Text>
                <Text style={styles.subtitle}>Priority: {reportData.priority || 'Standard'}</Text>
            </View>

            {/* Patient Information */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>👤 Patient Information</Text>
                <View style={styles.row}>
                    <Text style={styles.label}>Patient Name:</Text>
                    <Text style={styles.value}>{reportData.patientInfo?.name || reportData.userId?.name || 'N/A'}</Text>
                </View>
                <View style={styles.row}>
                    <Text style={styles.label}>Email:</Text>
                    <Text style={styles.value}>{reportData.userId?.email || 'N/A'}</Text>
                </View>
                {reportData.patientInfo?.age && (
                    <View style={styles.row}>
                        <Text style={styles.label}>Age:</Text>
                        <Text style={styles.value}>{reportData.patientInfo.age} years</Text>
                    </View>
                )}
                {reportData.patientInfo?.gender && (
                    <View style={styles.row}>
                        <Text style={styles.label}>Gender:</Text>
                        <Text style={styles.value}>{reportData.patientInfo.gender}</Text>
                    </View>
                )}
            </View>

            {/* Scan Details */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>🔬 Scan Details</Text>
                <View style={styles.row}>
                    <Text style={styles.label}>Scan Type:</Text>
                    <Text style={styles.value}>{reportData.scanDetails?.scanType || 'MRI Brain'}</Text>
                </View>
                <View style={styles.row}>
                    <Text style={styles.label}>Scan Date:</Text>
                    <Text style={styles.value}>{formatDate(reportData.scanDetails?.scanDate || reportData.generatedDate)}</Text>
                </View>
            </View>

            {/* Analysis Results */}
            {reportData.analysisId && (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>🤖 Analysis Results</Text>
                    <View style={styles.analysisBox}>
                        <View style={styles.row}>
                            <Text style={styles.label}>Tumor Detected:</Text>
                            <Text style={[styles.value, reportData.analysisId.tumorDetected ? styles.tumorDetected : styles.noTumor]}>
                                {reportData.analysisId.tumorDetected ? '⚠️ YES' : '✅ NO'}
                            </Text>
                        </View>
                        <View style={styles.row}>
                            <Text style={styles.label}>Confidence Score:</Text>
                            <Text style={styles.value}>{reportData.analysisId.confidenceScore}%</Text>
                        </View>
                        {reportData.analysisId.tumorDetected && (
                            <>
                                <View style={styles.row}>
                                    <Text style={styles.label}>Tumor Level:</Text>
                                    <Text style={styles.value}>{reportData.analysisId.tumorLevel}</Text>
                                </View>
                                <View style={styles.row}>
                                    <Text style={styles.label}>Tumor Grade:</Text>
                                    <Text style={styles.value}>{reportData.analysisId.tumorGrade}</Text>
                                </View>
                            </>
                        )}
                    </View>
                </View>
            )}

            {/* Clinical Findings */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>🔍 Clinical Findings</Text>
                <View style={styles.contentBox}>
                    <Text style={styles.contentText}>
                        {reportData.findings || 'No specific findings recorded.'}
                    </Text>
                </View>
            </View>

            {/* Clinical Impression */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>💭 Clinical Impression</Text>
                <View style={styles.contentBox}>
                    <Text style={styles.contentText}>
                        {reportData.impression || 'No impression recorded.'}
                    </Text>
                </View>
            </View>

            {/* Recommendations */}
            {reportData.recommendations && (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>📋 Recommendations</Text>
                    <View style={styles.contentBox}>
                        <Text style={styles.contentText}>{reportData.recommendations}</Text>
                    </View>
                </View>
            )}

            {/* Assigned Doctor */}
            {reportData.assignedDoctorId && (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>👨‍⚕️ Assigned Doctor</Text>
                    <View style={styles.row}>
                        <Text style={styles.label}>Doctor Name:</Text>
                        <Text style={styles.value}>Dr. {reportData.assignedDoctorId.name}</Text>
                    </View>
                    <View style={styles.row}>
                        <Text style={styles.label}>Specialization:</Text>
                        <Text style={styles.value}>{reportData.assignedDoctorId.specialization || 'General Medicine'}</Text>
                    </View>
                </View>
            )}

            {/* Doctor Notes */}
            {reportData.doctorNotes && (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>📝 Doctor's Notes</Text>
                    <View style={styles.contentBox}>
                        <Text style={styles.contentText}>{reportData.doctorNotes}</Text>
                    </View>
                    {reportData.verificationDate && (
                        <Text style={[styles.subtitle, { marginTop: 10 }]}>
                            Verified on: {formatDate(reportData.verificationDate)}
                        </Text>
                    )}
                </View>
            )}

            {/* Footer */}
            <View style={styles.footer}>
                <Text style={styles.footerText}>Brain Tumor Detection System</Text>
                <Text style={styles.footerText}>This report was generated automatically by our AI-powered analysis system.</Text>
                <Text style={styles.footerText}>For medical decisions, please consult with qualified healthcare professionals.</Text>
                <Text style={styles.footerText}>Report ID: {reportData._id}</Text>
            </View>
        </Page>
    </Document>
);

export default ReportPDF;
