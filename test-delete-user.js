const axios = require('axios');

async function testDeleteUser() {
    try {
        console.log('🔍 Testing Delete User Functionality...\n');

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

        const testUser = usersResponse.data.users.find(u => u.role === 'user' && u.email !== 'admin@btd.com');
        
        if (testUser) {
            console.log(`\n🗑️  Testing deletion for user: ${testUser.name} (${testUser.email})`);
            console.log(`   User ID: ${testUser._id}`);
            
            try {
                const deleteResponse = await axios.delete(`http://localhost:4001/api/admin/user/${testUser._id}`, {
                    headers: { Authorization: `Bearer ${adminToken}` }
                });
                
                console.log('Delete response:', JSON.stringify(deleteResponse.data, null, 2));
                
                if (deleteResponse.data.success) {
                    console.log('✅ User deleted successfully');
                    
                    // Verify deletion
                    const verifyResponse = await axios.get('http://localhost:4001/api/admin/users', {
                        headers: { Authorization: `Bearer ${adminToken}` }
                    });
                    
                    const deletedUser = verifyResponse.data.users.find(u => u._id === testUser._id);
                    if (!deletedUser) {
                        console.log('✅ Verified: User no longer exists in database');
                    } else {
                        console.log('❌ User still exists in database');
                    }
                } else {
                    console.log('❌ Delete failed:', deleteResponse.data.message);
                }
                
            } catch (error) {
                console.error('❌ Delete request failed:');
                if (error.response) {
                    console.error('Status:', error.response.status);
                    console.error('Data:', JSON.stringify(error.response.data, null, 2));
                } else {
                    console.error('Error:', error.message);
                }
            }
        } else {
            console.log('❌ No suitable test user found');
        }

    } catch (error) {
        console.error('❌ Test failed:', error.response?.data || error.message);
    }
}

testDeleteUser();
