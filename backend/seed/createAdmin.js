import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import UserModel from '../src/models/UserModel.js';

const createAdminUser = async () => {
    try {
        await mongoose.connect(process.env.MONGOURL);
        console.log('MongoDB connected...');

        const adminEmail = 'vicky7354@gmail.com';
        const adminPassword = 'Admin@123';

        const existingAdmin = await UserModel.findOne({ email: adminEmail });
        if (existingAdmin) {
            existingAdmin.role = 'admin';
            existingAdmin.isverified = true;
            await existingAdmin.save();
            console.log('Existing user updated to Admin!');
        } else {
            const hashedPassword = await bcrypt.hash(adminPassword, 10);
            await UserModel.create({
                name: 'Super Admin',
                email: adminEmail,
                mobile: 9876543210,
                password: hashedPassword,
                role: 'admin',
                isverified: true,
            });
            console.log('New Admin user created successfully!');
        }

        console.log(`Email: ${adminEmail}`);
        console.log(`Password: ${adminPassword}`);
        process.exit(0);
    } catch (error) {
        console.error('Error creating admin:', error.message);
        process.exit(1);
    }
};

createAdminUser();
