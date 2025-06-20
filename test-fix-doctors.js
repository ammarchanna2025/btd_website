const axios = require('axios');

async function testFixDoctors() {
    try {
        console.log('🔧 Testing Doctor Verification Fix...\n');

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

        // Call the fix endpoint
        console.log('\n🔧 Calling fix doctor verification endpoint...');
        const fixResponse = await axios.post('http://localhost:4001/api/admin/fix-doctor-verification', {}, {
            headers: { Authorization: `Bearer ${adminToken}` }
        });

        console.log('Fix response:', JSON.stringify(fixResponse.data, null, 2));

        if (fixResponse.data.success) {
            console.log(`✅ Fix successful: ${fixResponse.data.message}`);
            console.log(`Updated ${fixResponse.data.updated} doctors`);
        } else {
            console.log('❌ Fix failed:', fixResponse.data.message);
        }

        // Test existing doctor login after fix
        console.log('\n🔍 Testing existing doctor login after fix...');
        
        const testDoctors = [
            { email: 'doctor@btd.com', password: 'doctor123' },
            { email: 'doctor2@btd.com', password: 'doctor123' }
        ];

        for (const cred of testDoctors) {
            try {
                console.log(`\n   Testing ${cred.email}...`);
                const loginResponse = await axios.post('http://localhost:4001/api/auth/login', cred);

                if (loginResponse.data.success) {
                    console.log(`   ✅ Login successful!`);
                    console.log(`   User data:`, JSON.stringify(loginResponse.data.user, null, 2));
                    
                    const doctorToken = loginResponse.data.token;
                    
                    // Test dashboard access
                    try {
                        console.log(`   Testing dashboard access...`);
                        const dashboardResponse = await axios.get('http://localhost:4001/api/doctor/dashboard', {
                            headers: { Authorization: `Bearer ${doctorToken}` }
                        });
                        
                        if (dashboardResponse.data.success) {
                            console.log(`   ✅ Dashboard access successful!`);
                        } else {
                            console.log(`   ❌ Dashboard access failed:`, dashboardResponse.data.message);
                        }
                    } catch (dashError) {
                        console.log(`   ❌ Dashboard error:`, dashError.response?.data?.message || dashError.message);
                    }
                } else {
                    console.log(`   ❌ Login failed:`, loginResponse.data.message);
                }
            } catch (error) {
                console.log(`   ❌ Error:`, error.response?.data?.message || error.message);
            }
        }

        console.log('\n🎉 Doctor verification fix testing completed!');

    } catch (error) {
        console.error('❌ Test failed:', error.response?.data || error.message);
    }
}

testFixDoctors();
