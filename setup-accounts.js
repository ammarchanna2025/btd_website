// Setup script to create default admin and doctor accounts
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const setupAccounts = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/mern-auth');
        console.log('Connected to MongoDB');

        // Default Admin Account
        const adminData = {
            name: 'System Administrator',
            email: 'admin@btd.com',
            password: await bcrypt.hash('admin123', 10),
            role: 'admin',
            isAccountVerified: true,
            isApproved: true
        };

        // Default Doctor Account
        const doctorData = {
            name: 'Dr. Sarah Johnson',
            email: 'doctor@btd.com',
            password: await bcrypt.hash('doctor123', 10),
            role: 'doctor',
            specialization: 'Radiology',
            licenseNumber: 'MD-RAD-2024-001',
            isAccountVerified: true,
            isApproved: true
        };

        // Additional Doctor Account
        const doctor2Data = {
            name: 'Dr. Michael Chen',
            email: 'doctor2@btd.com',
            password: await bcrypt.hash('doctor123', 10),
            role: 'doctor',
            specialization: 'Neurology',
            licenseNumber: 'MD-NEU-2024-002',
            isAccountVerified: true,
            isApproved: true
        };

        // Check if accounts already exist
        const existingAdmin = await userModel.findOne({ email: adminData.email });
        const existingDoctor = await userModel.findOne({ email: doctorData.email });
        const existingDoctor2 = await userModel.findOne({ email: doctor2Data.email });

        // Create admin if doesn't exist
        if (!existingAdmin) {
            const admin = new userModel(adminData);
            await admin.save();
            console.log('✅ Admin account created successfully');
        } else {
            console.log('ℹ️  Admin account already exists');
        }

        // Create doctor if doesn't exist
        if (!existingDoctor) {
            const doctor = new userModel(doctorData);
            await doctor.save();
            console.log('✅ Doctor account created successfully');
        } else {
            console.log('ℹ️  Doctor account already exists');
        }

        // Create second doctor if doesn't exist
        if (!existingDoctor2) {
            const doctor2 = new userModel(doctor2Data);
            await doctor2.save();
            console.log('✅ Second doctor account created successfully');
        } else {
            console.log('ℹ️  Second doctor account already exists');
        }

        console.log('\n🎉 Account setup completed!');
        console.log('\n📋 Login Credentials:');
        console.log('==========================================');
        console.log('👨‍💼 ADMIN ACCOUNT:');
        console.log('   Email: admin@btd.com');
        console.log('   Password: admin123');
        console.log('   Role: Administrator');
        console.log('');
        console.log('👨‍⚕️ DOCTOR ACCOUNT 1:');
        console.log('   Email: doctor@btd.com');
        console.log('   Password: doctor123');
        console.log('   Role: Doctor (Radiology)');
        console.log('   License: MD-RAD-2024-001');
        console.log('');
        console.log('👨‍⚕️ DOCTOR ACCOUNT 2:');
        console.log('   Email: doctor2@btd.com');
        console.log('   Password: doctor123');
        console.log('   Role: Doctor (Neurology)');
        console.log('   License: MD-NEU-2024-002');
        console.log('==========================================');

        await mongoose.disconnect();
        console.log('\n✅ Database connection closed');

    } catch (error) {
        console.error('❌ Error setting up accounts:', error);
        process.exit(1);
    }
};

setupAccounts();
