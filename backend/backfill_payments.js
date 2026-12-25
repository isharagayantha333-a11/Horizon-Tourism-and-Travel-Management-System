const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const Payment = require('./models/Payment');
const Reservation = require('./models/Reservation');

async function backfill() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        const reservations = await Reservation.find();
        console.log(`Checking ${reservations.length} reservations...`);

        let createdCount = 0;
        for (const resv of reservations) {
            const existingPayment = await Payment.findOne({ reservation: resv._id });
            if (!existingPayment) {
                await Payment.create({
                    reservation: resv._id,
                    user: resv.user,
                    amount: resv.totalPrice,
                    type: 'Income',
                    category: 'Reservation',
                    status: 'Pending',
                    paymentMethod: resv.paymentMethod || 'Cash',
                    paymentDate: resv.createdAt || new Date()
                });
                createdCount++;
            }
        }

        console.log(`Successfully backfilled ${createdCount} payment records.`);

    } catch (err) {
        console.error('Error during backfill:', err.message);
    } finally {
        mongoose.connection.close();
    }
}

backfill();
