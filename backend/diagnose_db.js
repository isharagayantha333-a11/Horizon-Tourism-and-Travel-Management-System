const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

async function diagnose() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const Payment = mongoose.model('Payment', new mongoose.Schema({}, { strict: false }));
        const Reservation = mongoose.model('Reservation', new mongoose.Schema({}, { strict: false }));

        const pCount = await Payment.countDocuments();
        const rCount = await Reservation.countDocuments();

        console.log(`DIAGNOSTIC_RESULTS`);
        console.log(`PAYMENT_COUNT:${pCount}`);
        console.log(`RESERVATION_COUNT:${rCount}`);

        const lastP = await Payment.findOne().sort({ createdAt: -1 });
        console.log(`LAST_PAYMENT:${JSON.stringify(lastP)}`);

        const lastR = await Reservation.findOne().sort({ createdAt: -1 });
        console.log(`LAST_RESERVATION:${JSON.stringify(lastR)}`);

    } catch (err) {
        console.log(`DIAGNOSTIC_ERROR:${err.message}`);
    } finally {
        mongoose.connection.close();
    }
}
diagnose();
