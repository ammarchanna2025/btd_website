const axios = require('axios');

async function testDoctorLoginFixed() {
    try {
        console.log('🔍 Testing Fixed Doctor Login...\n');

        // Test with the doctor we created in the previous test
        console.log('1. Testing login with test doctor...');
        const doctorLoginResponse = await axios.post('http://localhost:4001/api/auth/login', {
            email: 'testdoctorlogin@example.com',
            password: 'doctor123'
        });

        if (!doctorLoginResponse.data.success) {
            console.log('❌ Doctor login failed:', doctorLoginResponse.data.message);
            return;
        }

        console.log('✅ Doctor login successful!');
        console.log('User data:', JSON.stringify(doctorLoginResponse.data.user, null, 2));

        const doctorToken = doctorLoginResponse.data.token;

        console.log('\n2. Testing doctor dashboard endpoints...');
        
        // Test doctor dashboard endpoint
        try {
            console.log('Testing /api/doctor/dashboard...');
            const dashboardResponse = await axios.get('http://localhost:4001/api/doctor/dashboard', {
                headers: { Authorization: `Bearer ${doctorToken}` }
            });
            
            if (dashboardResponse.data.success) {
                console.log('✅ Doctor dashboard endpoint working');
                console.log('Dashboard stats:', JSON.stringify(dashboardResponse.data.stats, null, 2));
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
            
            if (reportsResponse.data.success) {
                console.log('✅ Doctor reports endpoint working');
                console.log(`Found ${reportsResponse.data.reports.length} assigned reports`);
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

        // Test auth check endpoint
        try {
            console.log('\nTesting /api/auth/is-authenticated...');
            const authResponse = await axios.get('http://localhost:4001/api/auth/is-authenticated', {
                headers: { Authorization: `Bearer ${doctorToken}` }
            });
            
            if (authResponse.data.success) {
                console.log('✅ Auth check endpoint working');
                console.log('Authenticated user:', JSON.stringify(authResponse.data.user, null, 2));
            } else {
                console.log('❌ Auth check failed:', authResponse.data.message);
            }
        } catch (error) {
            console.error('❌ Auth check error:');
            if (error.response) {
                console.error('Status:', error.response.status);
                console.error('Data:', JSON.stringify(error.response.data, null, 2));
            } else {
                console.error('Error:', error.message);
            }
        }

        console.log('\n🎉 Doctor login and dashboard access test completed!');

    } catch (error) {
        console.error('❌ Test failed:', error.response?.data || error.message);
    }
}

testDoctorLoginFixed();
