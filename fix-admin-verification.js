
const baseURL = 'http://localhost:4001';

async function fixAdminVerification() {
    console.log('🔧 Fixing Admin Account Verification...');
    console.log('======================================');

    try {
        // Test login with current admin account
        console.log('1. Testing current admin login...');
        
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
            console.log('✅ Admin can login successfully!');
            console.log('User Data:', loginData.user);
            
            // Test admin dashboard access
            console.log('\n2. Testing admin dashboard access...');
            const dashboardResponse = await fetch(`${baseURL}/api/admin/dashboard`, {
                credentials: 'include'
            });
            
            const dashboardData = await dashboardResponse.json();
            console.log('Dashboard Response:', dashboardData.success ? '✅ Success' : '❌ Failed');
            
            if (dashboardData.success) {
                console.log('✅ Admin dashboard access working!');
            } else {
                console.log('❌ Dashboard access failed:', dashboardData.message);
            }
            
        } else {
            console.log('❌ Admin login failed:', loginData.message);
        }
        
    } catch (error) {
        console.log('❌ Error:', error.message);
    }

    console.log('\n🎯 NEXT STEPS:');
    console.log('==============');
    console.log('1. The backend has been updated to auto-verify admin accounts');
    console.log('2. Existing admin should now work even if unverified');
    console.log('3. Try logging in at: http://localhost:5173/login');
    console.log('4. Use: admin@btd.com / admin123');
    console.log('5. Should redirect to: http://localhost:5173/admin');
    
    console.log('\n📋 If still having issues:');
    console.log('- Clear browser cookies/storage');
    console.log('- Try registering a new admin account');
    console.log('- Check browser console for errors');
}

fixAdminVerification();
