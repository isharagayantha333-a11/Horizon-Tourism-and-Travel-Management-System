const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const Reservation = require('./models/Reservation');
const Vehicle = require('./models/Vehicle');
const User = require('./models/User');

async function verifyVehicleBooking() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('--- VEHICLE BOOKING VERIFICATION ---');

        // 1. Find an available vehicle
        let vehicle = await Vehicle.findOne({ status: 'Available' });
        if (!vehicle) {
            console.log('No available vehicle found to test. Creating one...');
            vehicle = await Vehicle.create({
                type: 'Car',
                model: 'Test Verification Car',
                plateNumber: 'VERIFY-' + Date.now(),
                driverName: 'Test Driver',
                status: 'Available',
                pricePerDay: 50
            });
        }
        console.log(`Testing with vehicle: ${vehicle.model} (${vehicle._id})`);

        // 2. Find a user (Customer)
        const user = await User.findOne({ role: 'Customer' });
        if (!user) {
            console.error('No customer user found to test.');
            return;
        }

        // 3. Create a reservation via controller-like payload
        const bookingPayload = {
            vehicle: vehicle._id,
            user: user._id,
            customerName: 'Verification Test User',
            idNo: 'V-123456',
            email: 'verify@test.com',
            phone: '0712345678',
            checkIn: new Date(),
            checkOut: new Date(Date.now() + 86400000), // tomorrow
            guests: 4,
            totalPrice: 100
        };

        const reservation = await Reservation.create(bookingPayload);
        console.log('Reservation created successfully.');

        // 4. Update vehicle status (simulating controller)
        await Vehicle.findByIdAndUpdate(vehicle._id, { status: 'Booked' });
        console.log('Manual vehicle status update performed.');

        // 5. Verify status and fields
        const updatedVehicle = await Vehicle.findById(vehicle._id);
        const savedReservation = await Reservation.findById(reservation._id);

        console.log(`\nResults:`);
        console.log(`Vehicle Status: ${updatedVehicle.status} (Expected: Booked)`);
        console.log(`Reservation Name: ${savedReservation.customerName} (Expected: Verification Test User)`);
        console.log(`Reservation Phone: ${savedReservation.phone} (Expected: 0712345678)`);

        // Cleanup (optional but good for test scripts)
        // await Reservation.findByIdAndDelete(reservation._id);
        // await Vehicle.findByIdAndUpdate(vehicle._id, { status: 'Available' });

        console.log('\n--- VERIFICATION COMPLETE ---');
    } catch (err) {
        console.error('Verification failed:', err);
    } finally {
        mongoose.connection.close();
    }
}

verifyVehicleBooking();
