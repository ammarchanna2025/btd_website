const axios = require('axios');

async function testLogin() {
    try {
        console.log('Testing login API...');
        
        const response = await axios.post('http://localhost:4001/api/auth/login', {
            email: 'admin@btd.com',
            password: 'admin123'
        }, {
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        console.log('Login Response:');
        console.log('Status:', response.status);
        console.log('Data:', JSON.stringify(response.data, null, 2));
        
        if (response.data.success && response.data.token) {
            console.log('✅ Login successful with token!');
            console.log('Token:', response.data.token.substring(0, 20) + '...');
        } else {
            console.log('❌ Login failed or no token returned');
        }
        
    } catch (error) {
        console.error('❌ Login test failed:');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        } else {
            console.error('Error:', error.message);
        }
    }
}

testLogin();
