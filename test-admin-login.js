// Test script to verify admin login functionality
const baseURL = 'http://localhost:4001';

async function testAdminLogin() {
    console.log('🧪 Testing Admin Login Flow...');
    console.log('================================');

    // Step 1: Register Admin
    console.log('1. Registering admin account...');
    try {
        const registerResponse = await fetch(`${baseURL}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({
                name: 'System Administrator',
                email: 'admin@btd.com',
                password: 'admin123',
                role: 'admin'
            })
        });
        
        const registerData = await registerResponse.json();
        console.log('Register Response:', registerData);
        
        if (!registerData.success && !registerData.message.includes('already exists')) {
            console.log('❌ Registration failed:', registerData.message);
            return;
        }
        
        console.log('✅ Admin account ready');
        
    } catch (error) {
        console.log('❌ Registration error:', error.message);
        return;
    }

    // Step 2: Login as Admin
    console.log('\n2. Testing admin login...');
    try {
        const loginResponse = await fetch(`${baseURL}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({
                email: 'admin@btd.com',
                password: 'admin123'
            })
        });
        
        const loginData = await loginResponse.json();
        console.log('Login Response:', loginData);
        
        if (loginData.success) {
            console.log('✅ Admin login successful!');
            console.log('User Data:', loginData.user);
            
            // Step 3: Test authentication check
            console.log('\n3. Testing authentication check...');
            const authResponse = await fetch(`${baseURL}/api/auth/is-authenticated`, {
                credentials: 'include'
            });
            
            const authData = await authResponse.json();
            console.log('Auth Check Response:', authData);
            
            if (authData.success) {
                console.log('✅ Authentication check passed!');
                console.log('Authenticated User:', authData.user);
            } else {
                console.log('❌ Authentication check failed');
            }
            
        } else {
            console.log('❌ Admin login failed:', loginData.message);
        }
        
    } catch (error) {
        console.log('❌ Login error:', error.message);
    }

    console.log('\n🎯 INSTRUCTIONS FOR FRONTEND:');
    console.log('=============================');
    console.log('1. Go to: http://localhost:5173/login');
    console.log('2. Use credentials:');
    console.log('   Email: admin@btd.com');
    console.log('   Password: admin123');
    console.log('3. Should redirect to: http://localhost:5173/admin');
    console.log('');
    console.log('If you still get /unauthorized, check browser console for errors.');
}

testAdminLogin();
