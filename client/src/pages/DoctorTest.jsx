import { useState, useContext } from 'react';
import { AppContent } from '../context/AppContext';
import axios from 'axios';
import { toast } from 'react-toastify';

const DoctorTest = () => {
    const { backendUrl, userData, isLoggedin } = useContext(AppContent);
    const [testResults, setTestResults] = useState([]);
    const [testing, setTesting] = useState(false);

    const addResult = (message, success = true) => {
        setTestResults(prev => [...prev, { message, success, timestamp: new Date().toLocaleTimeString() }]);
    };

    const testDoctorEndpoints = async () => {
        setTesting(true);
        setTestResults([]);

        try {
            addResult('🔍 Starting doctor endpoint tests...');

            // Test 1: Auth check
            addResult('Testing auth check...');
            try {
                const authResponse = await axios.get(`${backendUrl}/api/auth/is-authenticated`);
                if (authResponse.data.success) {
                    addResult('✅ Auth check successful');
                    addResult(`User: ${authResponse.data.user.name} (${authResponse.data.user.role})`);
                    addResult(`Approved: ${authResponse.data.user.isApproved}`);
                    addResult(`Verified: ${authResponse.data.user.isAccountVerified}`);
                } else {
                    addResult('❌ Auth check failed: ' + authResponse.data.message, false);
                }
            } catch (error) {
                addResult('❌ Auth check error: ' + (error.response?.data?.message || error.message), false);
            }

            // Test 2: Dashboard
            addResult('Testing dashboard endpoint...');
            try {
                const dashboardResponse = await axios.get(`${backendUrl}/api/doctor/dashboard`);
                if (dashboardResponse.data.success) {
                    addResult('✅ Dashboard endpoint successful');
                    addResult(`Stats: ${JSON.stringify(dashboardResponse.data.stats)}`);
                } else {
                    addResult('❌ Dashboard failed: ' + dashboardResponse.data.message, false);
                }
            } catch (error) {
                addResult('❌ Dashboard error: ' + (error.response?.data?.message || error.message), false);
            }

            // Test 3: Reports
            addResult('Testing reports endpoint...');
            try {
                const reportsResponse = await axios.get(`${backendUrl}/api/doctor/reports`);
                if (reportsResponse.data.success) {
                    addResult('✅ Reports endpoint successful');
                    addResult(`Reports count: ${reportsResponse.data.reports.length}`);
                } else {
                    addResult('❌ Reports failed: ' + reportsResponse.data.message, false);
                }
            } catch (error) {
                addResult('❌ Reports error: ' + (error.response?.data?.message || error.message), false);
            }

            addResult('🎉 Testing completed!');

        } catch (error) {
            addResult('❌ Test suite failed: ' + error.message, false);
        } finally {
            setTesting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Doctor Dashboard Test</h1>
                
                {/* Current State */}
                <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
                    <h2 className="text-xl font-semibold mb-4">Current State</h2>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <p><strong>Logged In:</strong> {isLoggedin ? 'Yes' : 'No'}</p>
                            <p><strong>User Data:</strong> {userData ? 'Available' : 'Not Available'}</p>
                        </div>
                        <div>
                            {userData && (
                                <>
                                    <p><strong>Name:</strong> {userData.name}</p>
                                    <p><strong>Email:</strong> {userData.email}</p>
                                    <p><strong>Role:</strong> {userData.role}</p>
                                    <p><strong>Approved:</strong> {userData.isApproved ? 'Yes' : 'No'}</p>
                                    <p><strong>Verified:</strong> {userData.isAccountVerified ? 'Yes' : 'No'}</p>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* Test Button */}
                <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
                    <button
                        onClick={testDoctorEndpoints}
                        disabled={testing}
                        className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 disabled:opacity-50"
                    >
                        {testing ? 'Testing...' : 'Test Doctor Endpoints'}
                    </button>
                </div>

                {/* Test Results */}
                {testResults.length > 0 && (
                    <div className="bg-white rounded-lg shadow-sm p-6">
                        <h2 className="text-xl font-semibold mb-4">Test Results</h2>
                        <div className="space-y-2 max-h-96 overflow-y-auto">
                            {testResults.map((result, index) => (
                                <div
                                    key={index}
                                    className={`p-3 rounded ${
                                        result.success ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
                                    }`}
                                >
                                    <span className="text-xs text-gray-500">{result.timestamp}</span>
                                    <div className="font-mono text-sm">{result.message}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Quick Login */}
                <div className="bg-white rounded-lg shadow-sm p-6 mt-8">
                    <h2 className="text-xl font-semibold mb-4">Quick Test Login</h2>
                    <p className="text-gray-600 mb-4">Use these credentials to test:</p>
                    <div className="bg-gray-100 p-4 rounded">
                        <p><strong>Email:</strong> debug1748786327963@btd.com</p>
                        <p><strong>Password:</strong> doctor123</p>
                    </div>
                    <a href="/login" className="inline-block mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                        Go to Login
                    </a>
                </div>
            </div>
        </div>
    );
};

export default DoctorTest;
