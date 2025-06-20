const axios = require('axios');

async function testDoctorAssignment() {
    try {
        console.log('🔍 Testing Doctor Assignment...\n');

        // Login as admin
        const loginResponse = await axios.post('http://localhost:4001/api/auth/login', {
            email: 'admin@btd.com',
            password: 'admin123'
        });

        const adminToken = loginResponse.data.token;
        console.log('✅ Admin login successful');

        // Get available doctors
        const doctorsResponse = await axios.get('http://localhost:4001/api/doctor/available', {
            headers: { Authorization: `Bearer ${adminToken}` }
        });

        console.log(`✅ Found ${doctorsResponse.data.doctors.length} available doctors`);
        const firstDoctor = doctorsResponse.data.doctors[0];
        console.log(`Using doctor: ${firstDoctor.name} (${firstDoctor._id})`);

        // Get reports
        const reportsResponse = await axios.get('http://localhost:4001/api/report/user/all', {
            headers: { Authorization: `Bearer ${adminToken}` }
        });

        const firstReport = reportsResponse.data.reports[0];
        console.log(`\nTesting assignment for report: ${firstReport._id}`);
        console.log(`Report title: ${firstReport.reportTitle}`);
        console.log(`Current status: ${firstReport.status}`);

        // Assign report to doctor
        console.log(`\nAssigning report to doctor ${firstDoctor.name}...`);
        const assignResponse = await axios.put(`http://localhost:4001/api/report/assign/${firstReport._id}`, {
            doctorId: firstDoctor._id
        }, {
            headers: { Authorization: `Bearer ${adminToken}` }
        });

        console.log('Assignment response:', JSON.stringify(assignResponse.data, null, 2));

        if (assignResponse.data.success) {
            console.log('✅ Report assigned successfully!');
            
            // Verify the assignment by fetching the report again
            const updatedReportResponse = await axios.get(`http://localhost:4001/api/report/${firstReport._id}`, {
                headers: { Authorization: `Bearer ${adminToken}` }
            });
            
            const updatedReport = updatedReportResponse.data.report;
            console.log(`\nUpdated report status: ${updatedReport.status}`);
            console.log(`Assigned doctor: ${updatedReport.assignedDoctorId ? updatedReport.assignedDoctorId.name : 'None'}`);
        } else {
            console.log('❌ Assignment failed:', assignResponse.data.message);
        }

    } catch (error) {
        console.error('❌ Test failed:', error.response?.data || error.message);
    }
}

testDoctorAssignment();
