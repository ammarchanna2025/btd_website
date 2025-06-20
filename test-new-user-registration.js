const axios = require('axios');

async function testNewUserRegistration() {
    try {
        console.log('🔍 Testing New User Registration and Dashboard Access...\n');

        // Generate unique email for testing
        const timestamp = Date.now();
        const testEmail = `testuser${timestamp}@example.com`;
        const testName = `Test User ${timestamp}`;

        console.log(`Creating new user: ${testName} (${testEmail})`);

        // Step 1: Register new user
        const registerResponse = await axios.post('http://localhost:4001/api/auth/register', {
            name: testName,
            email: testEmail,
            password: 'testpassword123',
            role: 'user'
        });

        console.log('Registration response:', JSON.stringify(registerResponse.data, null, 2));

        if (!registerResponse.data.success) {
            console.log('❌ Registration failed:', registerResponse.data.message);
            return;
        }

        if (!registerResponse.data.token) {
            console.log('❌ No token returned in registration response');
            return;
        }

        console.log('✅ Registration successful');
        console.log('✅ Token received:', registerResponse.data.token.substring(0, 20) + '...');

        const token = registerResponse.data.token;

        // Step 2: Test dashboard data fetching with the token
        console.log('\n🔍 Testing dashboard data fetching...');

        try {
            // Test uploads endpoint
            console.log('Testing uploads endpoint...');
            const uploadsResponse = await axios.get('http://localhost:4001/api/upload/user', {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log('Uploads response:', uploadsResponse.data);

            // Test reports endpoint
            console.log('Testing reports endpoint...');
            const reportsResponse = await axios.get('http://localhost:4001/api/report/user/all', {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log('Reports response:', reportsResponse.data);

            // Test auth check endpoint
            console.log('Testing auth check endpoint...');
            const authResponse = await axios.get('http://localhost:4001/api/auth/is-authenticated', {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log('Auth check response:', authResponse.data);

            console.log('\n✅ All dashboard endpoints working correctly!');

        } catch (error) {
            console.error('❌ Dashboard data fetching failed:');
            if (error.response) {
                console.error('Status:', error.response.status);
                console.error('Data:', JSON.stringify(error.response.data, null, 2));
            } else {
                console.error('Error:', error.message);
            }
        }

        // Step 3: Test login with the new user
        console.log('\n🔍 Testing login with new user...');
        try {
            const loginResponse = await axios.post('http://localhost:4001/api/auth/login', {
                email: testEmail,
                password: 'testpassword123'
            });

            console.log('Login response:', JSON.stringify(loginResponse.data, null, 2));

            if (loginResponse.data.success && loginResponse.data.token) {
                console.log('✅ Login successful after registration');
            } else {
                console.log('❌ Login failed after registration');
            }
        } catch (error) {
            console.error('❌ Login test failed:', error.response?.data || error.message);
        }

    } catch (error) {
        console.error('❌ Test failed:', error.response?.data || error.message);
    }
}

testNewUserRegistration();
