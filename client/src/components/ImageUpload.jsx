/* eslint-disable react/prop-types */
import { useState, useContext } from 'react';
import { useDropzone } from 'react-dropzone';
import { AppContent } from '../context/AppContext';
import axios from 'axios';
import { toast } from 'react-toastify';

const ImageUpload = ({ onUploadSuccess }) => {
    const { backendUrl } = useContext(AppContent);
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);

    const onDrop = async (acceptedFiles) => {
        const file = acceptedFiles[0];
        if (!file) return;

        // Validate file type
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/tiff', 'image/tif'];
        const isDicom = file.name.toLowerCase().endsWith('.dcm');
        const isNifti = file.name.toLowerCase().endsWith('.nii') || file.name.toLowerCase().endsWith('.nii.gz');

        if (!allowedTypes.includes(file.type) && !isDicom && !isNifti) {
            toast.error('Please upload a valid medical image file (JPEG, PNG, TIFF, DICOM, NIfTI)');
            return;
        }

        // Validate file size (50MB limit)
        if (file.size > 50 * 1024 * 1024) {
            toast.error('File size must be less than 50MB');
            return;
        }

        const formData = new FormData();
        formData.append('mriImage', file);

        try {
            setUploading(true);
            setUploadProgress(0);

            const response = await axios.post(
                `${backendUrl}/api/upload/mri`,
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                    onUploadProgress: (progressEvent) => {
                        const progress = Math.round(
                            (progressEvent.loaded * 100) / progressEvent.total
                        );
                        setUploadProgress(progress);
                    },
                }
            );

            if (response.data.success) {
                toast.success('MRI image uploaded successfully!');
                onUploadSuccess && onUploadSuccess();
            } else {
                toast.error(response.data.message || 'Upload failed');
            }
        } catch (error) {
            console.error('Upload error:', error);
            toast.error(error.response?.data?.message || 'Upload failed');
        } finally {
            setUploading(false);
            setUploadProgress(0);
        }
    };

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'image/*': ['.jpeg', '.jpg', '.png', '.tiff', '.tif'],
            'application/dicom': ['.dcm'],
            'application/gzip': ['.nii.gz'],
            'application/x-gzip': ['.nii.gz'],
            'application/octet-stream': ['.nii', '.nii.gz'],
        },
        multiple: false,
        disabled: uploading,
    });

    return (
        <div className="max-w-2xl mx-auto">
            <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                    isDragActive
                        ? 'border-blue-400 bg-blue-50'
                        : uploading
                        ? 'border-gray-300 bg-gray-50 cursor-not-allowed'
                        : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'
                }`}
            >
                <input {...getInputProps()} />
                
                {uploading ? (
                    <div className="space-y-4">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                        <div className="space-y-2">
                            <p className="text-sm text-gray-600">Uploading... {uploadProgress}%</p>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                                <div
                                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                    style={{ width: `${uploadProgress}%` }}
                                ></div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="mx-auto w-16 h-16 text-gray-400">
                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                                />
                            </svg>
                        </div>
                        
                        <div>
                            <p className="text-lg font-medium text-gray-900">
                                {isDragActive ? 'Drop your MRI image here' : 'Upload MRI Image'}
                            </p>
                            <p className="text-sm text-gray-600 mt-2">
                                Drag and drop your MRI scan, or click to browse
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                                Supports: JPEG, PNG, TIFF, DICOM, NIfTI (.nii, .nii.gz) (Max 50MB)
                            </p>
                        </div>

                        <button
                            type="button"
                            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        >
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            Choose File
                        </button>
                    </div>
                )}
            </div>

            {/* Upload Guidelines */}
            <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="text-sm font-medium text-blue-900 mb-2">Upload Guidelines:</h4>
                <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Ensure the MRI image is clear and properly oriented</li>
                    <li>• Supported formats: JPEG, PNG, TIFF, DICOM, NIfTI (.nii, .nii.gz)</li>
                    <li>• Maximum file size: 50MB</li>
                    <li>• For best results, use high-resolution images</li>
                    <li>• NIfTI (.nii.gz) files provide the most accurate neuroimaging analysis</li>
                    <li>• DICOM files are also excellent for medical imaging analysis</li>
                </ul>
            </div>
        </div>
    );
};

export default ImageUpload;
