const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const Payment = require('./models/Payment');
const Reservation = require('./models/Reservation');

async function checkDB() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        const paymentCount = await Payment.countDocuments();
        console.log(`Total Payments: ${paymentCount}`);

        const payments = await Payment.find().limit(5);
        console.log('Recent Payments:', JSON.stringify(payments, null, 2));

        const reservationCount = await Reservation.countDocuments();
        console.log(`Total Reservations: ${reservationCount}`);

        const reservations = await Reservation.find().limit(5);
        console.log('Recent Reservations:', JSON.stringify(reservations, null, 2));

    } catch (err) {
        console.error('Error:', err);
    } finally {
        mongoose.connection.close();
    }
}

checkDB();
