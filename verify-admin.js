// Script to manually verify admin account
const baseURL = 'http://localhost:4001';

async function verifyAdmin() {
    console.log('🔧 Manually Verifying Admin Account...');
    console.log('=====================================');

    try {
        // First, let's try to update the admin account directly via API
        // We'll create a simple verification endpoint call
        
        console.log('Admin account details from your screenshot:');
        console.log('- ID: 683c2dc204ff5bf758ce70fd');
        console.log('- Email: admin@btd.com');
        console.log('- Name: System Administrator');
        console.log('- Role: admin');
        console.log('- isAccountVerified: false ← This needs to be true');
        
        console.log('\n📋 SOLUTION OPTIONS:');
        console.log('====================');
        
        console.log('\n1. 🚀 QUICK FIX - Update Backend Code:');
        console.log('   - Admin accounts should be auto-verified');
        console.log('   - I\'ll update the registration code');
        
        console.log('\n2. 🔐 LOGIN PROCESS:');
        console.log('   - Go to: http://localhost:5173/login');
        console.log('   - Use: admin@btd.com / admin123');
        console.log('   - Should work even if unverified (for admin role)');
        
        console.log('\n3. 📧 EMAIL VERIFICATION (if needed):');
        console.log('   - Check if email verification is required');
        console.log('   - Admin should bypass email verification');
        
    } catch (error) {
        console.log('❌ Error:', error.message);
    }
}

verifyAdmin();
