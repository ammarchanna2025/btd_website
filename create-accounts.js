// Simple script to create admin and doctor accounts via API
const baseURL = 'http://localhost:4001';

async function createAccounts() {
    console.log('🧠 Creating Admin and Doctor Accounts...');
    console.log('=======================================');

    // Admin Account
    const adminData = {
        name: 'System Administrator',
        email: 'admin@btd.com',
        password: 'admin123',
        role: 'admin'
    };

    // Doctor Account 1
    const doctorData = {
        name: 'Dr. Sarah Johnson',
        email: 'doctor@btd.com',
        password: 'doctor123',
        role: 'doctor',
        specialization: 'Radiology',
        licenseNumber: 'MD-RAD-2024-001'
    };

    // Doctor Account 2
    const doctor2Data = {
        name: 'Dr. Michael Chen',
        email: 'doctor2@btd.com',
        password: 'doctor123',
        role: 'doctor',
        specialization: 'Neurology',
        licenseNumber: 'MD-NEU-2024-002'
    };

    try {
        // Create Admin
        console.log('Creating admin account...');
        const adminResponse = await fetch(`${baseURL}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(adminData)
        });
        const adminResult = await adminResponse.json();
        console.log('Admin:', adminResult.success ? '✅ Created' : `❌ ${adminResult.message}`);

        // Create Doctor 1
        console.log('Creating doctor account 1...');
        const doctorResponse = await fetch(`${baseURL}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(doctorData)
        });
        const doctorResult = await doctorResponse.json();
        console.log('Doctor 1:', doctorResult.success ? '✅ Created' : `❌ ${doctorResult.message}`);

        // Create Doctor 2
        console.log('Creating doctor account 2...');
        const doctor2Response = await fetch(`${baseURL}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(doctor2Data)
        });
        const doctor2Result = await doctor2Response.json();
        console.log('Doctor 2:', doctor2Result.success ? '✅ Created' : `❌ ${doctor2Result.message}`);

    } catch (error) {
        console.error('❌ Error creating accounts:', error.message);
    }

    console.log('\n🎉 Account Creation Completed!');
    console.log('\n📋 LOGIN CREDENTIALS:');
    console.log('==========================================');
    console.log('👨‍💼 ADMIN ACCOUNT:');
    console.log('   Email: admin@btd.com');
    console.log('   Password: admin123');
    console.log('   Access: http://localhost:5173/admin');
    console.log('');
    console.log('👨‍⚕️ DOCTOR ACCOUNT 1:');
    console.log('   Email: doctor@btd.com');
    console.log('   Password: doctor123');
    console.log('   Specialization: Radiology');
    console.log('   Access: http://localhost:5173/doctor');
    console.log('');
    console.log('👨‍⚕️ DOCTOR ACCOUNT 2:');
    console.log('   Email: doctor2@btd.com');
    console.log('   Password: doctor123');
    console.log('   Specialization: Neurology');
    console.log('   Access: http://localhost:5173/doctor');
    console.log('==========================================');
    console.log('\n📝 NOTES:');
    console.log('- Doctor accounts need admin approval');
    console.log('- Login as admin first to approve doctors');
    console.log('- Then doctors can access their dashboard');
}

createAccounts();
