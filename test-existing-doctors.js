const axios = require('axios');

async function testExistingDoctors() {
    try {
        console.log('🔍 Testing Existing Doctor Accounts...\n');

        // First, get admin access to see all doctors
        console.log('1. Getting admin access...');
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

        // Get all users to see existing doctors
        console.log('\n2. Getting all existing doctors...');
        const usersResponse = await axios.get('http://localhost:4001/api/admin/users', {
            headers: { Authorization: `Bearer ${adminToken}` }
        });

        const doctors = usersResponse.data.users.filter(user => user.role === 'doctor');
        console.log(`Found ${doctors.length} existing doctors:`);
        
        doctors.forEach((doctor, index) => {
            console.log(`   ${index + 1}. ${doctor.name} (${doctor.email})`);
            console.log(`      - Approved: ${doctor.isApproved}`);
            console.log(`      - Verified: ${doctor.isAccountVerified}`);
            console.log(`      - ID: ${doctor._id}`);
            console.log('');
        });

        // Update existing doctors to be verified
        console.log('3. Updating existing doctors to be verified...');
        for (const doctor of doctors) {
            if (!doctor.isAccountVerified) {
                try {
                    console.log(`   Updating ${doctor.name}...`);
                    
                    // We need to directly update the database since there's no API endpoint for this
                    // Let's use a different approach - create a temporary endpoint or update via direct DB query
                    
                    // For now, let's test if we can make them work by ensuring they're approved
                    if (!doctor.isApproved) {
                        const approveResponse = await axios.put(`http://localhost:4001/api/admin/doctor/${doctor._id}/status`, {
                            isApproved: true
                        }, {
                            headers: { Authorization: `Bearer ${adminToken}` }
                        });
                        
                        if (approveResponse.data.success) {
                            console.log(`   ✅ ${doctor.name} approved`);
                        } else {
                            console.log(`   ❌ Failed to approve ${doctor.name}`);
                        }
                    } else {
                        console.log(`   ✅ ${doctor.name} already approved`);
                    }
                } catch (error) {
                    console.log(`   ❌ Error updating ${doctor.name}:`, error.response?.data?.message || error.message);
                }
            } else {
                console.log(`   ✅ ${doctor.name} already verified`);
            }
        }

        // Test login with existing doctors
        console.log('\n4. Testing login with existing doctors...');
        
        // Try to login with known doctor credentials
        const testCredentials = [
            { email: 'doctor@btd.com', passwords: ['doctor123', 'password123', 'admin123'] },
            { email: 'doctor2@btd.com', passwords: ['doctor123', 'password123', 'admin123'] },
            { email: 'saba@gmail.com', passwords: ['saba123', 'password123', 'admin123'] }
        ];

        for (const cred of testCredentials) {
            console.log(`\n   Testing ${cred.email}...`);
            let loginSuccess = false;
            
            for (const password of cred.passwords) {
                try {
                    console.log(`     Trying password: ${password}`);
                    const loginResponse = await axios.post('http://localhost:4001/api/auth/login', {
                        email: cred.email,
                        password: password
                    });

                    if (loginResponse.data.success) {
                        console.log(`     ✅ Login successful with ${password}!`);
                        console.log(`     User data:`, JSON.stringify(loginResponse.data.user, null, 2));
                        
                        const doctorToken = loginResponse.data.token;
                        
                        // Test dashboard access
                        try {
                            console.log(`     Testing dashboard access...`);
                            const dashboardResponse = await axios.get('http://localhost:4001/api/doctor/dashboard', {
                                headers: { Authorization: `Bearer ${doctorToken}` }
                            });
                            
                            if (dashboardResponse.data.success) {
                                console.log(`     ✅ Dashboard access successful!`);
                                console.log(`     Stats:`, JSON.stringify(dashboardResponse.data.stats, null, 2));
                            } else {
                                console.log(`     ❌ Dashboard access failed:`, dashboardResponse.data.message);
                            }
                        } catch (dashError) {
                            console.log(`     ❌ Dashboard error:`, dashError.response?.data?.message || dashError.message);
                        }
                        
                        loginSuccess = true;
                        break;
                    } else {
                        console.log(`     ❌ Failed: ${loginResponse.data.message}`);
                    }
                } catch (error) {
                    console.log(`     ❌ Error: ${error.response?.data?.message || error.message}`);
                }
            }
            
            if (!loginSuccess) {
                console.log(`     ❌ Could not login with any password for ${cred.email}`);
            }
        }

        console.log('\n🎉 Existing doctor testing completed!');

    } catch (error) {
        console.error('❌ Test failed:', error.response?.data || error.message);
    }
}

testExistingDoctors();
