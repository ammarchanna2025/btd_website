/* eslint-disable react/prop-types */
import { useState, useEffect } from 'react';

const NiftiViewer = ({ filePath, fileName }) => {
    const [imageInfo, setImageInfo] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        // For now, we'll show file information
        // In a real implementation, you'd use a library like niivue or similar
        const getFileInfo = () => {
            setLoading(true);
            try {
                const info = {
                    fileName: fileName,
                    format: 'NIfTI',
                    description: 'Neuroimaging Informatics Technology Initiative format',
                    isCompressed: fileName.toLowerCase().endsWith('.gz'),
                    estimatedSlices: 'Unknown (requires processing)',
                    dimensions: 'Unknown (requires processing)',
                    voxelSize: 'Unknown (requires processing)'
                };
                setImageInfo(info);
                setError(null);
            } catch (err) {
                setError('Failed to load NIfTI file information');
            } finally {
                setLoading(false);
            }
        };

        if (fileName) {
            getFileInfo();
        }
    }, [filePath, fileName]);

    if (loading) {
        return (
            <div className="flex items-center justify-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-2 text-gray-600">Loading NIfTI file...</span>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center">
                    <svg className="w-5 h-5 text-red-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="text-red-700">{error}</span>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center mb-4">
                <div className="bg-blue-100 p-2 rounded-lg mr-3">
                    <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                </div>
                <div>
                    <h3 className="text-lg font-semibold text-gray-900">NIfTI Brain Scan</h3>
                    <p className="text-sm text-gray-600">{imageInfo?.fileName}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="space-y-3">
                    <div className="flex justify-between">
                        <span className="text-sm font-medium text-gray-700">Format:</span>
                        <span className="text-sm text-gray-900">{imageInfo?.format}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-sm font-medium text-gray-700">Compressed:</span>
                        <span className="text-sm text-gray-900">
                            {imageInfo?.isCompressed ? 'Yes (.gz)' : 'No'}
                        </span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-sm font-medium text-gray-700">Dimensions:</span>
                        <span className="text-sm text-gray-900">{imageInfo?.dimensions}</span>
                    </div>
                </div>
                <div className="space-y-3">
                    <div className="flex justify-between">
                        <span className="text-sm font-medium text-gray-700">Voxel Size:</span>
                        <span className="text-sm text-gray-900">{imageInfo?.voxelSize}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-sm font-medium text-gray-700">Slices:</span>
                        <span className="text-sm text-gray-900">{imageInfo?.estimatedSlices}</span>
                    </div>
                </div>
            </div>

            {/* Placeholder for 3D viewer */}
            <div className="bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <div className="space-y-4">
                    <svg className="mx-auto h-16 w-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                    <div>
                        <h4 className="text-lg font-medium text-gray-900 mb-2">3D Brain Viewer</h4>
                        <p className="text-gray-600 mb-4">
                            NIfTI file uploaded successfully. The 3D viewer will be available after processing.
                        </p>
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                            <p className="text-sm text-blue-800">
                                <strong>NIfTI Format Benefits:</strong>
                            </p>
                            <ul className="text-sm text-blue-700 mt-2 space-y-1 text-left">
                                <li>• Contains 3D/4D volumetric brain data</li>
                                <li>• Preserves spatial orientation and metadata</li>
                                <li>• Standard format for neuroimaging research</li>
                                <li>• Optimal for AI-based brain tumor detection</li>
                                <li>• Supports multi-slice analysis</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>

            {/* Processing Status */}
            <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-center">
                    <svg className="w-5 h-5 text-yellow-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                        <p className="text-sm font-medium text-yellow-800">Processing NIfTI File</p>
                        <p className="text-sm text-yellow-700">
                            Your brain scan is being prepared for AI analysis. This may take a few moments.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NiftiViewer;
