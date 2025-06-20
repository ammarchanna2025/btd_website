const axios = require('axios');

async function updateExistingDoctors() {
    try {
        console.log('🔧 Updating Existing Doctors to be Verified...\n');

        // Get admin access
        const adminLoginResponse = await axios.post('http://localhost:4001/api/auth/login', {
            email: 'admin@btd.com',
            password: 'admin123'
        });

        if (!adminLoginResponse.data.success) {
            console.log('❌ Admin login failed');
            return;
        }

        const adminToken = adminLoginResponse.data.token;
        console.log('✅ Admin login successful');

        // Get all users
        const usersResponse = await axios.get('http://localhost:4001/api/admin/users', {
            headers: { Authorization: `Bearer ${adminToken}` }
        });

        const doctors = usersResponse.data.users.filter(user => user.role === 'doctor');
        const unverifiedDoctors = doctors.filter(doctor => !doctor.isAccountVerified);
        
        console.log(`Found ${doctors.length} total doctors`);
        console.log(`Found ${unverifiedDoctors.length} unverified doctors`);

        if (unverifiedDoctors.length === 0) {
            console.log('✅ All doctors are already verified!');
            return;
        }

        // We need to create a temporary API endpoint to update verification status
        // Or we can use a direct database update approach
        
        console.log('\n🔧 Creating temporary verification update endpoint...');
        
        // Let's create a simple script that can be run on the server to update the database
        const updateScript = `
// Run this script on the server to update existing doctors
const mongoose = require('mongoose');
const userModel = require('./models/userModel.js');

async function updateDoctors() {
    try {
        const result = await userModel.updateMany(
            { role: 'doctor', isAccountVerified: false },
            { $set: { isAccountVerified: true } }
        );
        console.log('Updated', result.modifiedCount, 'doctors to be verified');
    } catch (error) {
        console.error('Error updating doctors:', error);
    }
}

updateDoctors();
`;

        console.log('Database update script:');
        console.log(updateScript);

        // Alternative: Let's try to create new verified doctor accounts for testing
        console.log('\n🔧 Creating verified test doctor accounts...');
        
        const testDoctors = [
            {
                name: 'Dr. Test Verified',
                email: 'testverified@btd.com',
                password: 'doctor123',
                role: 'doctor',
                specialization: 'Radiology',
                licenseNumber: 'VERIFIED123'
            }
        ];

        for (const doctorData of testDoctors) {
            try {
                console.log(`Creating ${doctorData.name}...`);
                
                const registerResponse = await axios.post('http://localhost:4001/api/auth/register', doctorData);
                
                if (registerResponse.data.success) {
                    console.log(`✅ ${doctorData.name} created successfully`);
                    console.log('User data:', JSON.stringify(registerResponse.data.user, null, 2));
                    
                    // Approve the doctor
                    const doctorId = registerResponse.data.user.id;
                    const approveResponse = await axios.put(`http://localhost:4001/api/admin/doctor/${doctorId}/status`, {
                        isApproved: true
                    }, {
                        headers: { Authorization: `Bearer ${adminToken}` }
                    });
                    
                    if (approveResponse.data.success) {
                        console.log(`✅ ${doctorData.name} approved successfully`);
                        
                        // Test login immediately
                        const testLoginResponse = await axios.post('http://localhost:4001/api/auth/login', {
                            email: doctorData.email,
                            password: doctorData.password
                        });
                        
                        if (testLoginResponse.data.success) {
                            console.log(`✅ ${doctorData.name} login test successful`);
                            console.log('Login user data:', JSON.stringify(testLoginResponse.data.user, null, 2));
                            
                            // Test dashboard
                            const testToken = testLoginResponse.data.token;
                            const dashboardResponse = await axios.get('http://localhost:4001/api/doctor/dashboard', {
                                headers: { Authorization: `Bearer ${testToken}` }
                            });
                            
                            if (dashboardResponse.data.success) {
                                console.log(`✅ ${doctorData.name} dashboard test successful`);
                            } else {
                                console.log(`❌ ${doctorData.name} dashboard test failed:`, dashboardResponse.data.message);
                            }
                        } else {
                            console.log(`❌ ${doctorData.name} login test failed:`, testLoginResponse.data.message);
                        }
                    } else {
                        console.log(`❌ Failed to approve ${doctorData.name}:`, approveResponse.data.message);
                    }
                } else {
                    console.log(`❌ Failed to create ${doctorData.name}:`, registerResponse.data.message);
                }
            } catch (error) {
                console.log(`❌ Error with ${doctorData.name}:`, error.response?.data?.message || error.message);
            }
        }

        console.log('\n🎉 Doctor update process completed!');
        console.log('\n📋 Summary:');
        console.log('- New doctors created with auto-verification will work immediately');
        console.log('- Existing doctors may need database update to set isAccountVerified: true');
        console.log('- Test with the new verified doctor: testverified@btd.com / doctor123');

    } catch (error) {
        console.error('❌ Update failed:', error.response?.data || error.message);
    }
}

updateExistingDoctors();
