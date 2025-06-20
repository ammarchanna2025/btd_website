const axios = require('axios');

async function debugDoctorFlow() {
    try {
        console.log('🔍 Complete Doctor Flow Debug...\n');

        // Step 1: Create a new doctor
        console.log('1. Creating new doctor...');
        const timestamp = Date.now();
        const doctorData = {
            name: `Dr. Debug ${timestamp}`,
            email: `debug${timestamp}@btd.com`,
            password: 'doctor123',
            role: 'doctor',
            specialization: 'Radiology',
            licenseNumber: `DEBUG${timestamp}`
        };

        const registerResponse = await axios.post('http://localhost:4001/api/auth/register', doctorData);
        console.log('Registration response:', JSON.stringify(registerResponse.data, null, 2));

        if (!registerResponse.data.success) {
            console.log('❌ Registration failed');
            return;
        }

        const doctorId = registerResponse.data.user.id;
        console.log('✅ Doctor created with ID:', doctorId);

        // Step 2: Admin login
        console.log('\n2. Admin login...');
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

        // Step 3: Admin approves doctor
        console.log('\n3. Admin approving doctor...');
        const approveResponse = await axios.put(`http://localhost:4001/api/admin/doctor/${doctorId}/status`, {
            isApproved: true
        }, {
            headers: { Authorization: `Bearer ${adminToken}` }
        });

        console.log('Approval response:', JSON.stringify(approveResponse.data, null, 2));

        if (!approveResponse.data.success) {
            console.log('❌ Doctor approval failed');
            return;
        }

        console.log('✅ Doctor approved successfully');

        // Step 4: Doctor login attempt
        console.log('\n4. Doctor login attempt...');
        const doctorLoginResponse = await axios.post('http://localhost:4001/api/auth/login', {
            email: doctorData.email,
            password: doctorData.password
        });

        console.log('Doctor login response:', JSON.stringify(doctorLoginResponse.data, null, 2));

        if (!doctorLoginResponse.data.success) {
            console.log('❌ Doctor login failed:', doctorLoginResponse.data.message);
            return;
        }

        const doctorToken = doctorLoginResponse.data.token;
        const doctorUser = doctorLoginResponse.data.user;
        console.log('✅ Doctor login successful');
        console.log('Doctor user data:', {
            id: doctorUser.id,
            name: doctorUser.name,
            email: doctorUser.email,
            role: doctorUser.role,
            isAccountVerified: doctorUser.isAccountVerified,
            isApproved: doctorUser.isApproved
        });

        // Step 5: Test auth check
        console.log('\n5. Testing auth check...');
        try {
            const authCheckResponse = await axios.get('http://localhost:4001/api/auth/is-authenticated', {
                headers: { Authorization: `Bearer ${doctorToken}` }
            });
            console.log('Auth check response:', JSON.stringify(authCheckResponse.data, null, 2));
            
            if (authCheckResponse.data.success) {
                console.log('✅ Auth check successful');
            } else {
                console.log('❌ Auth check failed:', authCheckResponse.data.message);
            }
        } catch (error) {
            console.log('❌ Auth check error:', error.response?.data?.message || error.message);
        }

        // Step 6: Test dashboard access
        console.log('\n6. Testing dashboard access...');
        try {
            const dashboardResponse = await axios.get('http://localhost:4001/api/doctor/dashboard', {
                headers: { Authorization: `Bearer ${doctorToken}` }
            });
            console.log('Dashboard response:', JSON.stringify(dashboardResponse.data, null, 2));
            
            if (dashboardResponse.data.success) {
                console.log('✅ Dashboard access successful!');
            } else {
                console.log('❌ Dashboard access failed:', dashboardResponse.data.message);
            }
        } catch (error) {
            console.log('❌ Dashboard access error:');
            console.log('   Status:', error.response?.status);
            console.log('   Message:', error.response?.data?.message || error.message);
            console.log('   Full response:', JSON.stringify(error.response?.data, null, 2));
        }

        // Step 7: Test reports access
        console.log('\n7. Testing reports access...');
        try {
            const reportsResponse = await axios.get('http://localhost:4001/api/doctor/reports', {
                headers: { Authorization: `Bearer ${doctorToken}` }
            });
            console.log('Reports response:', JSON.stringify(reportsResponse.data, null, 2));
            
            if (reportsResponse.data.success) {
                console.log('✅ Reports access successful!');
            } else {
                console.log('❌ Reports access failed:', reportsResponse.data.message);
            }
        } catch (error) {
            console.log('❌ Reports access error:');
            console.log('   Status:', error.response?.status);
            console.log('   Message:', error.response?.data?.message || error.message);
            console.log('   Full response:', JSON.stringify(error.response?.data, null, 2));
        }

        // Step 8: Check doctor status in database
        console.log('\n8. Checking doctor status in database...');
        try {
            const usersResponse = await axios.get('http://localhost:4001/api/admin/users', {
                headers: { Authorization: `Bearer ${adminToken}` }
            });
            
            const createdDoctor = usersResponse.data.users.find(u => u._id === doctorId);
            if (createdDoctor) {
                console.log('Doctor in database:', {
                    id: createdDoctor._id,
                    name: createdDoctor.name,
                    email: createdDoctor.email,
                    role: createdDoctor.role,
                    isAccountVerified: createdDoctor.isAccountVerified,
                    isApproved: createdDoctor.isApproved
                });
            } else {
                console.log('❌ Doctor not found in database');
            }
        } catch (error) {
            console.log('❌ Database check error:', error.response?.data?.message || error.message);
        }

        console.log('\n🎉 Complete doctor flow debug completed!');
        console.log('\n📋 Test credentials for frontend:');
        console.log(`   Email: ${doctorData.email}`);
        console.log(`   Password: ${doctorData.password}`);

    } catch (error) {
        console.error('❌ Debug failed:', error.response?.data || error.message);
    }
}

debugDoctorFlow();
