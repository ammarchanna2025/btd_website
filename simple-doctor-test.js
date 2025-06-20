const axios = require('axios');

async function simpleDoctorTest() {
    try {
        console.log('🔍 Simple Doctor Test...\n');

        // Test doctor login
        console.log('Testing doctor login...');
        const response = await axios.post('http://localhost:4001/api/auth/login', {
            email: 'testdoctorlogin@example.com',
            password: 'doctor123'
        });

        console.log('Login response:', JSON.stringify(response.data, null, 2));

        if (response.data.success) {
            console.log('✅ Doctor login successful!');
            
            const token = response.data.token;
            
            // Test dashboard
            console.log('\nTesting dashboard...');
            const dashboardResponse = await axios.get('http://localhost:4001/api/doctor/dashboard', {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            console.log('Dashboard response:', JSON.stringify(dashboardResponse.data, null, 2));
            
            if (dashboardResponse.data.success) {
                console.log('✅ Dashboard working!');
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

simpleDoctorTest();
