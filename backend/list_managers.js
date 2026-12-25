const mongoose = require('mongoose');
const User = require('./models/User');
const dotenv = require('dotenv');

dotenv.config();

async function listUsers() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const managers = await User.find({ role: 'Reservation Manager' });
        console.log('Reservation Managers:');
        managers.forEach(m => {
            console.log(`- ${m.name}: ${m.email}`);
        });
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

listUsers();
