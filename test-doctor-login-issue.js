const axios = require('axios');

async function testDoctorLoginIssue() {
    try {
        console.log('🔍 Testing Doctor Login Issue...\n');

        // First, get all users to see doctor accounts
        console.log('1. Getting all users to check doctor accounts...');
        const adminLoginResponse = await axios.post('http://localhost:4001/api/auth/login', {
            email: 'admin@btd.com',
            password: 'admin123'
        });

        const adminToken = adminLoginResponse.data.token;
        
        const usersResponse = await axios.get('http://localhost:4001/api/admin/users', {
            headers: { Authorization: `Bearer ${adminToken}` }
        });

        const doctors = usersResponse.data.users.filter(user => user.role === 'doctor');
        console.log(`Found ${doctors.length} doctors:`);
        
        doctors.forEach(doctor => {
            console.log(`   - ${doctor.name} (${doctor.email})`);
            console.log(`     Approved: ${doctor.isApproved}`);
            console.log(`     Verified: ${doctor.isAccountVerified}`);
            console.log('');
        });

        // Test with an approved doctor
        const approvedDoctor = doctors.find(d => d.isApproved);
        if (!approvedDoctor) {
            console.log('❌ No approved doctors found. Let me approve one...');
            
            if (doctors.length > 0) {
                const doctorToApprove = doctors[0];
                console.log(`Approving doctor: ${doctorToApprove.name}`);
                
                const approveResponse = await axios.put(`http://localhost:4001/api/admin/doctor/${doctorToApprove._id}/status`, {
                    isApproved: true
                }, {
                    headers: { Authorization: `Bearer ${adminToken}` }
                });
                
                if (approveResponse.data.success) {
                    console.log('✅ Doctor approved successfully');
                    approvedDoctor = { ...doctorToApprove, isApproved: true };
                } else {
                    console.log('❌ Failed to approve doctor:', approveResponse.data.message);
                    return;
                }
            } else {
                console.log('❌ No doctors found in system');
                return;
            }
        }

        console.log(`\n2. Testing login with approved doctor: ${approvedDoctor.name}`);
        
        // We need to know the password. Let's try common test passwords
        const testPasswords = ['doctor123', 'password123', 'admin123', 'test123'];
        let doctorLoginSuccess = false;
        let doctorToken = null;

        for (const password of testPasswords) {
            try {
                console.log(`   Trying password: ${password}`);
                const doctorLoginResponse = await axios.post('http://localhost:4001/api/auth/login', {
                    email: approvedDoctor.email,
                    password: password
                });

                if (doctorLoginResponse.data.success) {
                    console.log('✅ Doctor login successful!');
                    doctorToken = doctorLoginResponse.data.token;
                    doctorLoginSuccess = true;
                    break;
                } else {
                    console.log(`   ❌ Failed: ${doctorLoginResponse.data.message}`);
                }
            } catch (error) {
                console.log(`   ❌ Error: ${error.response?.data?.message || error.message}`);
            }
        }

        if (!doctorLoginSuccess) {
            console.log('❌ Could not login with any test password. Creating new test doctor...');
            
            // Create a new test doctor
            const newDoctorResponse = await axios.post('http://localhost:4001/api/auth/register', {
                name: 'Test Doctor Login',
                email: 'testdoctorlogin@example.com',
                password: 'doctor123',
                role: 'doctor',
                specialization: 'Radiology',
                licenseNumber: 'TEST123'
            });

            if (newDoctorResponse.data.success) {
                console.log('✅ New test doctor created');
                
                // Approve the new doctor
                const newDoctorId = newDoctorResponse.data.user.id;
                const approveNewResponse = await axios.put(`http://localhost:4001/api/admin/doctor/${newDoctorId}/status`, {
                    isApproved: true
                }, {
                    headers: { Authorization: `Bearer ${adminToken}` }
                });

                if (approveNewResponse.data.success) {
                    console.log('✅ New doctor approved');
                    
                    // Try login with new doctor
                    const newDoctorLoginResponse = await axios.post('http://localhost:4001/api/auth/login', {
                        email: 'testdoctorlogin@example.com',
                        password: 'doctor123'
                    });

                    if (newDoctorLoginResponse.data.success) {
                        console.log('✅ New doctor login successful!');
                        doctorToken = newDoctorLoginResponse.data.token;
                        doctorLoginSuccess = true;
                    }
                }
            }
        }

        if (!doctorLoginSuccess) {
            console.log('❌ Could not establish doctor login. Exiting test.');
            return;
        }

        console.log('\n3. Testing doctor dashboard endpoints...');
        
        // Test doctor dashboard endpoint
        try {
            console.log('Testing /api/doctor/dashboard...');
            const dashboardResponse = await axios.get('http://localhost:4001/api/doctor/dashboard', {
                headers: { Authorization: `Bearer ${doctorToken}` }
            });
            
            console.log('Dashboard response:', JSON.stringify(dashboardResponse.data, null, 2));
            
            if (dashboardResponse.data.success) {
                console.log('✅ Doctor dashboard endpoint working');
            } else {
                console.log('❌ Doctor dashboard failed:', dashboardResponse.data.message);
            }
        } catch (error) {
            console.error('❌ Doctor dashboard error:');
            if (error.response) {
                console.error('Status:', error.response.status);
                console.error('Data:', JSON.stringify(error.response.data, null, 2));
            } else {
                console.error('Error:', error.message);
            }
        }

        // Test doctor reports endpoint
        try {
            console.log('\nTesting /api/doctor/reports...');
            const reportsResponse = await axios.get('http://localhost:4001/api/doctor/reports', {
                headers: { Authorization: `Bearer ${doctorToken}` }
            });
            
            console.log('Reports response:', JSON.stringify(reportsResponse.data, null, 2));
            
            if (reportsResponse.data.success) {
                console.log('✅ Doctor reports endpoint working');
            } else {
                console.log('❌ Doctor reports failed:', reportsResponse.data.message);
            }
        } catch (error) {
            console.error('❌ Doctor reports error:');
            if (error.response) {
                console.error('Status:', error.response.status);
                console.error('Data:', JSON.stringify(error.response.data, null, 2));
            } else {
                console.error('Error:', error.message);
            }
        }

    } catch (error) {
        console.error('❌ Test failed:', error.response?.data || error.message);
    }
}

testDoctorLoginIssue();
