const axios = require('axios');

async function testFrontendDoctorFlow() {
    try {
        console.log('🔍 Testing Frontend Doctor Flow...\n');

        // Test the complete flow that the frontend would go through
        console.log('1. Doctor Login...');
        const loginResponse = await axios.post('http://localhost:4001/api/auth/login', {
            email: 'doctor@btd.com',
            password: 'doctor123'
        });

        if (!loginResponse.data.success) {
            console.log('❌ Login failed:', loginResponse.data.message);
            return;
        }

        console.log('✅ Login successful');
        console.log('User data:', JSON.stringify(loginResponse.data.user, null, 2));

        const token = loginResponse.data.token;
        const userData = loginResponse.data.user;

        // Test auth state check (what AppContext does)
        console.log('\n2. Testing auth state check...');
        try {
            const authResponse = await axios.get('http://localhost:4001/api/auth/is-authenticated', {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            if (authResponse.data.success) {
                console.log('✅ Auth state check successful');
                console.log('Auth user data:', JSON.stringify(authResponse.data.user, null, 2));
            } else {
                console.log('❌ Auth state check failed:', authResponse.data.message);
            }
        } catch (error) {
            console.log('❌ Auth state check error:', error.response?.data?.message || error.message);
        }

        // Test dashboard data fetching (what DoctorDashboard does)
        console.log('\n3. Testing dashboard data fetching...');
        
        // First API call - dashboard stats
        try {
            console.log('   Testing /api/doctor/dashboard...');
            const dashboardResponse = await axios.get('http://localhost:4001/api/doctor/dashboard', {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            if (dashboardResponse.data.success) {
                console.log('   ✅ Dashboard stats successful');
                console.log('   Stats:', JSON.stringify(dashboardResponse.data.stats, null, 2));
            } else {
                console.log('   ❌ Dashboard stats failed:', dashboardResponse.data.message);
            }
        } catch (error) {
            console.log('   ❌ Dashboard stats error:', error.response?.data?.message || error.message);
            console.log('   Full error:', error.response?.data || error.message);
        }

        // Second API call - assigned reports
        try {
            console.log('\n   Testing /api/doctor/reports...');
            const reportsResponse = await axios.get('http://localhost:4001/api/doctor/reports', {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            if (reportsResponse.data.success) {
                console.log('   ✅ Reports fetch successful');
                console.log(`   Found ${reportsResponse.data.reports.length} reports`);
                if (reportsResponse.data.reports.length > 0) {
                    console.log('   Sample report:', JSON.stringify(reportsResponse.data.reports[0], null, 2));
                }
            } else {
                console.log('   ❌ Reports fetch failed:', reportsResponse.data.message);
            }
        } catch (error) {
            console.log('   ❌ Reports fetch error:', error.response?.data?.message || error.message);
            console.log('   Full error:', error.response?.data || error.message);
        }

        // Test if there are any timing issues by adding delays
        console.log('\n4. Testing with delays (simulating frontend timing)...');
        
        await new Promise(resolve => setTimeout(resolve, 1000)); // 1 second delay
        
        try {
            console.log('   Re-testing dashboard after delay...');
            const delayedDashboardResponse = await axios.get('http://localhost:4001/api/doctor/dashboard', {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            if (delayedDashboardResponse.data.success) {
                console.log('   ✅ Delayed dashboard test successful');
            } else {
                console.log('   ❌ Delayed dashboard test failed:', delayedDashboardResponse.data.message);
            }
        } catch (error) {
            console.log('   ❌ Delayed dashboard test error:', error.response?.data?.message || error.message);
        }

        // Test concurrent requests (what might happen in frontend)
        console.log('\n5. Testing concurrent requests...');
        try {
            const [dashboardPromise, reportsPromise] = await Promise.allSettled([
                axios.get('http://localhost:4001/api/doctor/dashboard', {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                axios.get('http://localhost:4001/api/doctor/reports', {
                    headers: { Authorization: `Bearer ${token}` }
                })
            ]);

            console.log('   Dashboard concurrent result:', dashboardPromise.status, 
                dashboardPromise.status === 'fulfilled' ? 'SUCCESS' : dashboardPromise.reason?.response?.data?.message);
            console.log('   Reports concurrent result:', reportsPromise.status,
                reportsPromise.status === 'fulfilled' ? 'SUCCESS' : reportsPromise.reason?.response?.data?.message);
        } catch (error) {
            console.log('   ❌ Concurrent test error:', error.message);
        }

        // Test token validation
        console.log('\n6. Testing token validation...');
        console.log('   Token length:', token.length);
        console.log('   Token starts with:', token.substring(0, 20) + '...');
        
        // Test with malformed token
        try {
            console.log('   Testing with malformed token...');
            const badResponse = await axios.get('http://localhost:4001/api/doctor/dashboard', {
                headers: { Authorization: `Bearer invalid-token` }
            });
            console.log('   ❌ Should have failed with invalid token');
        } catch (error) {
            if (error.response?.status === 401) {
                console.log('   ✅ Correctly rejected invalid token');
            } else {
                console.log('   ⚠️ Unexpected error with invalid token:', error.response?.data?.message);
            }
        }

        console.log('\n🎉 Frontend doctor flow testing completed!');

    } catch (error) {
        console.error('❌ Test failed:', error.response?.data || error.message);
    }
}

testFrontendDoctorFlow();
