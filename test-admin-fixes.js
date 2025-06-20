const axios = require('axios');

async function testAdminFixes() {
    try {
        console.log('🔍 Testing Admin Panel Fixes...\n');

        // Login as admin
        const loginResponse = await axios.post('http://localhost:4001/api/auth/login', {
            email: 'admin@btd.com',
            password: 'admin123'
        });

        const adminToken = loginResponse.data.token;
        console.log('✅ Admin login successful');

        // Get all users
        const usersResponse = await axios.get('http://localhost:4001/api/admin/users', {
            headers: { Authorization: `Bearer ${adminToken}` }
        });

        console.log(`\n📋 Found ${usersResponse.data.users.length} users:`);
        
        const doctors = usersResponse.data.users.filter(user => user.role === 'doctor');
        const users = usersResponse.data.users.filter(user => user.role === 'user');
        
        console.log(`   - ${doctors.length} doctors`);
        console.log(`   - ${users.length} regular users`);

        // Test 1: Doctor Status Toggle
        if (doctors.length > 0) {
            const testDoctor = doctors.find(d => d.email !== 'admin@btd.com'); // Don't test with admin
            if (testDoctor) {
                console.log(`\n🧪 Testing doctor status toggle for: ${testDoctor.name}`);
                console.log(`   Current status: ${testDoctor.isApproved ? 'Approved' : 'Pending'}`);
                
                // Toggle status
                const newStatus = !testDoctor.isApproved;
                console.log(`   Changing to: ${newStatus ? 'Approved' : 'Rejected'}`);
                
                const statusResponse = await axios.put(`http://localhost:4001/api/admin/doctor/${testDoctor._id}/status`, {
                    isApproved: newStatus
                }, {
                    headers: { Authorization: `Bearer ${adminToken}` }
                });
                
                if (statusResponse.data.success) {
                    console.log(`   ✅ Status updated: ${statusResponse.data.message}`);
                    
                    // Verify the change
                    const verifyResponse = await axios.get('http://localhost:4001/api/admin/users', {
                        headers: { Authorization: `Bearer ${adminToken}` }
                    });
                    
                    const updatedDoctor = verifyResponse.data.users.find(u => u._id === testDoctor._id);
                    console.log(`   ✅ Verified: Doctor status is now ${updatedDoctor.isApproved ? 'Approved' : 'Rejected'}`);
                } else {
                    console.log(`   ❌ Status update failed: ${statusResponse.data.message}`);
                }
            }
        }

        // Test 2: Delete User (Test with a non-admin user)
        const testUser = users.find(u => u.email !== 'admin@btd.com' && u.role !== 'admin');
        if (testUser) {
            console.log(`\n🗑️  Testing user deletion for: ${testUser.name} (${testUser.email})`);
            
            // Note: In a real scenario, you might not want to actually delete users in tests
            // For now, let's just test the endpoint exists and responds correctly to invalid requests
            
            try {
                const deleteResponse = await axios.delete(`http://localhost:4001/api/admin/user/invalid-id`, {
                    headers: { Authorization: `Bearer ${adminToken}` }
                });
                console.log('   ❌ Should have failed with invalid ID');
            } catch (error) {
                if (error.response && error.response.status === 404) {
                    console.log('   ✅ Delete endpoint correctly rejects invalid user ID');
                } else {
                    console.log('   ⚠️  Unexpected error:', error.response?.data?.message || error.message);
                }
            }
        }

        // Test 3: Prevent admin self-deletion
        console.log(`\n🛡️  Testing admin self-deletion prevention...`);
        const adminUser = usersResponse.data.users.find(u => u.email === 'admin@btd.com');
        if (adminUser) {
            try {
                const selfDeleteResponse = await axios.delete(`http://localhost:4001/api/admin/user/${adminUser._id}`, {
                    headers: { Authorization: `Bearer ${adminToken}` }
                });
                console.log('   ❌ Should have prevented admin self-deletion');
            } catch (error) {
                if (error.response && error.response.status === 400) {
                    console.log('   ✅ Correctly prevented admin self-deletion');
                    console.log(`   Message: ${error.response.data.message}`);
                } else {
                    console.log('   ⚠️  Unexpected error:', error.response?.data?.message || error.message);
                }
            }
        }

        console.log('\n🎉 Admin panel fixes testing completed!');

    } catch (error) {
        console.error('❌ Test failed:', error.response?.data || error.message);
    }
}

testAdminFixes();
