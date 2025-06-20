import mongoose from 'mongoose';
import userModel from './models/userModel.js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

async function updateExistingDoctors() {
    try {
        console.log('🔧 Connecting to database...');
        
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to database');

        // Find all unverified doctors
        const unverifiedDoctors = await userModel.find({ 
            role: 'doctor', 
            isAccountVerified: false 
        });

        console.log(`Found ${unverifiedDoctors.length} unverified doctors:`);
        unverifiedDoctors.forEach(doctor => {
            console.log(`   - ${doctor.name} (${doctor.email})`);
        });

        if (unverifiedDoctors.length === 0) {
            console.log('✅ All doctors are already verified!');
            return;
        }

        // Update all unverified doctors to be verified
        console.log('\n🔧 Updating doctors to be verified...');
        const result = await userModel.updateMany(
            { role: 'doctor', isAccountVerified: false },
            { $set: { isAccountVerified: true } }
        );

        console.log(`✅ Updated ${result.modifiedCount} doctors to be verified`);

        // Verify the update
        const verifiedDoctors = await userModel.find({ 
            role: 'doctor', 
            isAccountVerified: true 
        });

        console.log(`\n✅ Now ${verifiedDoctors.length} doctors are verified:`);
        verifiedDoctors.forEach(doctor => {
            console.log(`   - ${doctor.name} (${doctor.email}) - Approved: ${doctor.isApproved}`);
        });

        console.log('\n🎉 Doctor verification update completed!');

    } catch (error) {
        console.error('❌ Error updating doctors:', error);
    } finally {
        // Close database connection
        await mongoose.connection.close();
        console.log('🔌 Database connection closed');
    }
}

updateExistingDoctors();
