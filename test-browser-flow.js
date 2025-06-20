const axios = require('axios');

async function testBrowserFlow() {
    try {
        console.log('🔍 Testing Browser-like Flow...\n');

        // Step 1: Login with working doctor
        console.log('1. Doctor login...');
        const loginResponse = await axios.post('http://localhost:4001/api/auth/login', {
            email: 'debug1748786327963@btd.com',
            password: 'doctor123'
        });

        if (!loginResponse.data.success) {
            console.log('❌ Login failed:', loginResponse.data.message);
            return;
        }

        console.log('✅ Login successful');
        const token = loginResponse.data.token;
        const userData = loginResponse.data.user;

        console.log('User data from login:', {
            id: userData.id,
            name: userData.name,
            email: userData.email,
            role: userData.role,
            isApproved: userData.isApproved,
            isAccountVerified: userData.isAccountVerified
        });

        // Step 2: Simulate what AppContext does - verify auth state
        console.log('\n2. Simulating AppContext auth verification...');
        
        // Set up axios with token (like the interceptor does)
        const axiosWithToken = axios.create({
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        try {
            const authCheckResponse = await axiosWithToken.get('http://localhost:4001/api/auth/is-authenticated');
            console.log('Auth check response:', authCheckResponse.data);
            
            if (authCheckResponse.data.success) {
                console.log('✅ Auth verification successful');
                const verifiedUserData = authCheckResponse.data.user;
                
                console.log('Verified user data:', {
                    id: verifiedUserData.id,
                    name: verifiedUserData.name,
                    email: verifiedUserData.email,
                    role: verifiedUserData.role,
                    isApproved: verifiedUserData.isApproved,
                    isAccountVerified: verifiedUserData.isAccountVerified
                });

                // Step 3: Check RoleBasedRoute logic
                console.log('\n3. Simulating RoleBasedRoute checks...');
                
                const isLoggedin = true;
                const allowedRoles = ['doctor'];
                
                console.log('RoleBasedRoute inputs:', {
                    isLoggedin,
                    userData: verifiedUserData,
                    allowedRoles
                });

                // Check 1: Is logged in?
                if (!isLoggedin) {
                    console.log('❌ Would redirect to login');
                    return;
                }

                // Check 2: User data exists?
                if (!verifiedUserData) {
                    console.log('❌ Would show loading spinner');
                    return;
                }

                // Check 3: Role allowed?
                if (allowedRoles && !allowedRoles.includes(verifiedUserData.role)) {
                    console.log('❌ Would redirect to unauthorized');
                    return;
                }

                // Check 4: Doctor approved?
                if (verifiedUserData.role === 'doctor' && verifiedUserData.isApproved === false) {
                    console.log('❌ Would redirect to pending approval');
                    console.log('Doctor approval status:', verifiedUserData.isApproved);
                    return;
                }

                console.log('✅ RoleBasedRoute would allow access');

                // Step 4: Test dashboard data fetching
                console.log('\n4. Testing dashboard data fetching...');
                
                try {
                    const dashboardResponse = await axiosWithToken.get('http://localhost:4001/api/doctor/dashboard');
                    console.log('Dashboard response:', dashboardResponse.data);
                    
                    if (dashboardResponse.data.success) {
                        console.log('✅ Dashboard data fetch successful');
                    } else {
                        console.log('❌ Dashboard data fetch failed:', dashboardResponse.data.message);
                    }
                } catch (dashError) {
                    console.log('❌ Dashboard error:', dashError.response?.data?.message || dashError.message);
                }

                try {
                    const reportsResponse = await axiosWithToken.get('http://localhost:4001/api/doctor/reports');
                    console.log('Reports response:', reportsResponse.data);
                    
                    if (reportsResponse.data.success) {
                        console.log('✅ Reports data fetch successful');
                    } else {
                        console.log('❌ Reports data fetch failed:', reportsResponse.data.message);
                    }
                } catch (reportsError) {
                    console.log('❌ Reports error:', reportsError.response?.data?.message || reportsError.message);
                }

            } else {
                console.log('❌ Auth verification failed:', authCheckResponse.data.message);
            }
        } catch (authError) {
            console.log('❌ Auth verification error:', authError.response?.data?.message || authError.message);
        }

        console.log('\n🎉 Browser flow simulation completed!');
        console.log('\n📋 Summary:');
        console.log('- If all steps passed, the issue is likely in the frontend timing or state management');
        console.log('- If any step failed, that\'s where the problem is');

    } catch (error) {
        console.error('❌ Test failed:', error.response?.data || error.message);
    }
}

testBrowserFlow();
