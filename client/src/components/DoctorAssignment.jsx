/* eslint-disable react/prop-types */
import { useState, useEffect, useContext } from 'react';
import { AppContent } from '../context/AppContext';
import axios from 'axios';
import { toast } from 'react-toastify';

const DoctorAssignment = ({ reportId, onClose, onSuccess }) => {
    const { backendUrl } = useContext(AppContent);
    const [doctors, setDoctors] = useState([]);
    const [selectedDoctor, setSelectedDoctor] = useState('');
    const [loading, setLoading] = useState(true);
    const [assigning, setAssigning] = useState(false);

    useEffect(() => {
        fetchAvailableDoctors();
    }, []);

    const fetchAvailableDoctors = async () => {
        try {
            const response = await axios.get(`${backendUrl}/api/doctor/available`);
            if (response.data.success) {
                setDoctors(response.data.doctors);
            }
        } catch (error) {
            toast.error('Error fetching available doctors');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleAssign = async () => {
        if (!selectedDoctor) {
            toast.error('Please select a doctor');
            return;
        }

        try {
            setAssigning(true);
            const response = await axios.put(`${backendUrl}/api/report/assign/${reportId}`, {
                doctorId: selectedDoctor
            });

            if (response.data.success) {
                toast.success('Report assigned to doctor successfully!');
                onSuccess && onSuccess();
            } else {
                toast.error(response.data.message);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Assignment failed');
        } finally {
            setAssigning(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                <div className="mt-3">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-medium text-gray-900">
                            Assign Report to Doctor
                        </h3>
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-gray-600"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    {loading ? (
                        <div className="flex justify-center py-8">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Select Doctor
                                </label>
                                <select
                                    value={selectedDoctor}
                                    onChange={(e) => setSelectedDoctor(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                >
                                    <option value="">Choose a doctor...</option>
                                    {doctors.map((doctor) => (
                                        <option key={doctor._id} value={doctor._id}>
                                            Dr. {doctor.name} - {doctor.specialization} 
                                            {doctor.currentWorkload > 0 && ` (${doctor.currentWorkload} pending)`}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {doctors.length === 0 && (
                                <div className="text-center py-4">
                                    <p className="text-gray-500">No approved doctors available</p>
                                </div>
                            )}

                            {selectedDoctor && (
                                <div className="bg-blue-50 p-3 rounded-lg">
                                    {(() => {
                                        const doctor = doctors.find(d => d._id === selectedDoctor);
                                        return doctor ? (
                                            <div>
                                                <h4 className="font-medium text-blue-900">Dr. {doctor.name}</h4>
                                                <p className="text-sm text-blue-800">{doctor.specialization}</p>
                                                <p className="text-sm text-blue-600">
                                                    Current workload: {doctor.currentWorkload} pending reports
                                                </p>
                                            </div>
                                        ) : null;
                                    })()}
                                </div>
                            )}

                            <div className="flex space-x-3 pt-4">
                                <button
                                    onClick={onClose}
                                    className="flex-1 px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleAssign}
                                    disabled={!selectedDoctor || assigning}
                                    className="flex-1 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                                >
                                    {assigning ? (
                                        <>
                                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2 inline-block"></div>
                                            Assigning...
                                        </>
                                    ) : (
                                        'Assign Report'
                                    )}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DoctorAssignment;
