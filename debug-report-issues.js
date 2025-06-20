const axios = require('axios');

async function debugReportIssues() {
    try {
        console.log('🔍 Debugging Report and Doctor Assignment Issues...\n');

        // First, login as admin to get token
        console.log('1. Logging in as admin...');
        const loginResponse = await axios.post('http://localhost:4001/api/auth/login', {
            email: 'admin@btd.com',
            password: 'admin123'
        });

        if (!loginResponse.data.success) {
            console.error('❌ Admin login failed:', loginResponse.data.message);
            return;
        }

        const adminToken = loginResponse.data.token;
        console.log('✅ Admin login successful');

        // Check available doctors
        console.log('\n2. Checking available doctors...');
        try {
            const doctorsResponse = await axios.get('http://localhost:4001/api/doctor/available', {
                headers: { Authorization: `Bearer ${adminToken}` }
            });
            
            console.log('Available doctors response:', JSON.stringify(doctorsResponse.data, null, 2));
            
            if (doctorsResponse.data.success && doctorsResponse.data.doctors.length > 0) {
                console.log(`✅ Found ${doctorsResponse.data.doctors.length} available doctors`);
                doctorsResponse.data.doctors.forEach(doctor => {
                    console.log(`   - ${doctor.name} (${doctor.specialization}) - Workload: ${doctor.currentWorkload}`);
                });
            } else {
                console.log('❌ No available doctors found');
            }
        } catch (error) {
            console.error('❌ Error fetching doctors:', error.response?.data || error.message);
        }

        // Check all users to see doctor status
        console.log('\n3. Checking all users (doctors)...');
        try {
            const usersResponse = await axios.get('http://localhost:4001/api/admin/users', {
                headers: { Authorization: `Bearer ${adminToken}` }
            });
            
            if (usersResponse.data.success) {
                const doctors = usersResponse.data.users.filter(user => user.role === 'doctor');
                console.log(`Found ${doctors.length} doctors in system:`);
                doctors.forEach(doctor => {
                    console.log(`   - ${doctor.name} (${doctor.email})`);
                    console.log(`     Approved: ${doctor.isApproved}`);
                    console.log(`     Verified: ${doctor.isAccountVerified}`);
                    console.log(`     Specialization: ${doctor.specialization || 'Not set'}`);
                    console.log('');
                });
            }
        } catch (error) {
            console.error('❌ Error fetching users:', error.response?.data || error.message);
        }

        // Check user reports
        console.log('\n4. Checking user reports...');
        try {
            const reportsResponse = await axios.get('http://localhost:4001/api/report/user/all', {
                headers: { Authorization: `Bearer ${adminToken}` }
            });
            
            console.log('User reports response:', JSON.stringify(reportsResponse.data, null, 2));
            
            if (reportsResponse.data.success && reportsResponse.data.reports.length > 0) {
                console.log(`✅ Found ${reportsResponse.data.reports.length} reports`);
                
                // Test viewing a specific report
                const firstReport = reportsResponse.data.reports[0];
                console.log(`\n5. Testing report view for report ID: ${firstReport._id}`);
                
                try {
                    const reportResponse = await axios.get(`http://localhost:4001/api/report/${firstReport._id}`, {
                        headers: { Authorization: `Bearer ${adminToken}` }
                    });
                    
                    console.log('Report details response:', JSON.stringify(reportResponse.data, null, 2));
                } catch (error) {
                    console.error('❌ Error fetching report details:', error.response?.data || error.message);
                }
            } else {
                console.log('❌ No reports found');
            }
        } catch (error) {
            console.error('❌ Error fetching reports:', error.response?.data || error.message);
        }

    } catch (error) {
        console.error('❌ Debug failed:', error.message);
    }
}

debugReportIssues();
