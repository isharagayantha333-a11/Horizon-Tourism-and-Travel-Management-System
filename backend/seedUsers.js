const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config();

const User = require('./models/User');

const users = [
    {
        name: 'Admin User',
        email: 'admin@sltourism.com',
        password: 'admin123',
        role: 'Admin'
    },
    {
        name: 'Reservation Manager',
        email: 'reservation@sltourism.com',
        password: 'admin123',
        role: 'Reservation Manager'
    },
    {
        name: 'Transport Manager',
        email: 'transport@sltourism.com',
        password: 'admin123',
        role: 'Transport Manager'
    },
    {
        name: 'Tour Guide Manager',
        email: 'tourguide@sltourism.com',
        password: 'admin123',
        role: 'Tour Guide Manager'
    },
    {
        name: 'Finance Manager',
        email: 'finance@sltourism.com',
        password: 'admin123',
        role: 'Finance Manager'
    },
    {
        name: 'Feedback Manager',
        email: 'feedback@sltourism.com',
        password: 'admin123',
        role: 'Feedback Manager'
    },
    {
        name: 'Inquiry Manager',
        email: 'inquiry@sltourism.com',
        password: 'admin123',
        role: 'Inquiry Manager'
    }
];

const seedUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected for seeding...');

        // Delete existing users
        await User.deleteMany({});
        console.log('Existing users cleared.');

        // Create new users (password will be hashed by the pre-save hook)
        for (const userData of users) {
            await User.create(userData);
            console.log(`✅ Created: ${userData.email} | Role: ${userData.role}`);
        }

        console.log('\n🎉 All users seeded successfully!');
        console.log('─────────────────────────────────────');
        console.log('Login credentials (all users):');
        console.log('Password: admin123');
        console.log('─────────────────────────────────────');
        users.forEach(u => console.log(`${u.role}: ${u.email}`));

        process.exit(0);
    } catch (err) {
        console.error('Seeding error:', err.message);
        process.exit(1);
    }
};

seedUsers();
