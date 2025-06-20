const axios = require('axios');

async function testVerifiedDoctor() {
    try {
        console.log('🔍 Testing Verified Doctor Account...\n');

        // Test with the verified doctor we created earlier
        console.log('Testing login with verified doctor: testverified@btd.com');
        const loginResponse = await axios.post('http://localhost:4001/api/auth/login', {
            email: 'testverified@btd.com',
            password: 'doctor123'
        });

        console.log('Login response:', JSON.stringify(loginResponse.data, null, 2));

        if (loginResponse.data.success) {
            console.log('✅ Login successful!');
            
            const token = loginResponse.data.token;
            const userData = loginResponse.data.user;
            
            console.log('User verification status:', userData.isAccountVerified);
            console.log('User approval status:', userData.isApproved);
            
            // Test dashboard
            console.log('\nTesting dashboard...');
            const dashboardResponse = await axios.get('http://localhost:4001/api/doctor/dashboard', {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            console.log('Dashboard response:', JSON.stringify(dashboardResponse.data, null, 2));
            
            if (dashboardResponse.data.success) {
                console.log('✅ Dashboard working perfectly!');
                console.log('\n🎉 This doctor account is working correctly!');
                console.log('\n📋 For frontend testing:');
                console.log('   Email: testverified@btd.com');
                console.log('   Password: doctor123');
                console.log('   Status: Verified and Approved');
            } else {
                console.log('❌ Dashboard failed');
            }
        } else {
            console.log('❌ Login failed');
        }

    } catch (error) {
        console.error('❌ Error:', error.response?.data || error.message);
    }
}

testVerifiedDoctor();
