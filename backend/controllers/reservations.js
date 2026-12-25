const Reservation = require('../models/Reservation');
const Residence = require('../models/Residence');
const Vehicle = require('../models/Vehicle');
const Driver = require('../models/Driver');
const TourGuide = require('../models/TourGuide');
const Payment = require('../models/Payment');
const sendEmail = require('../utils/sendEmail');

// @desc    Get all reservations
// @route   GET /api/reservations
// @access  Private
exports.getReservations = async (req, res) => {
    try {
        let query;

        // If customer, only show their reservations
        if (req.user.role === 'Customer') {
            query = Reservation.find({ user: req.user.id }).populate('residence vehicle driver tourGuide');
        } else {
            query = Reservation.find().populate('residence vehicle user driver tourGuide');
        }

        const reservations = await query;
        res.status(200).json({ success: true, count: reservations.length, data: reservations });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Create reservation
// @route   POST /api/reservations
// @access  Private (Customer)
exports.createReservation = async (req, res) => {
    try {
        req.body.user = req.user._id;

        // Check if residence exists (if provided) and it's NOT a tour guide booking (where residence is just a pickup location)
        if (req.body.residence && !req.body.tourGuide) {
            const residence = await Residence.findById(req.body.residence);
            if (!residence) {
                return res.status(404).json({ success: false, error: 'Residence not found' });
            }

            // Basic double booking check for residence
            const existing = await Reservation.findOne({
                residence: req.body.residence,
                status: { $ne: 'Cancelled' },
                checkIn: { $lt: req.body.checkOut },
                checkOut: { $gt: req.body.checkIn }
            });

            if (existing) {
                return res.status(400).json({ success: false, error: 'Double booking detected for these dates' });
            }

            // Mark residence as unavailable
            await Residence.findByIdAndUpdate(req.body.residence, { availability: false });
        }

        // Check if vehicle exists (if provided)
        if (req.body.vehicle) {
            const vehicle = await Vehicle.findById(req.body.vehicle);
            if (!vehicle) {
                return res.status(404).json({ success: false, error: 'Vehicle not found' });
            }
            if (vehicle.status !== 'Available') {
                return res.status(400).json({ success: false, error: 'Vehicle is not available for booking' });
            }

            // Mark vehicle as booked
            await Vehicle.findByIdAndUpdate(req.body.vehicle, { status: 'Booked' });
        }

        // Check if driver exists (if provided)
        if (req.body.driver) {
            const driver = await Driver.findById(req.body.driver);
            if (!driver) {
                return res.status(404).json({ success: false, error: 'Driver not found' });
            }
            if (driver.status !== 'Available') {
                return res.status(400).json({ success: false, error: 'Selected driver is not available' });
            }

            // Mark driver as on trip
            await Driver.findByIdAndUpdate(req.body.driver, { status: 'On Trip' });
        }

        // Check if tour guide exists (if provided)
        if (req.body.tourGuide) {
            const guide = await TourGuide.findById(req.body.tourGuide);
            if (!guide) {
                return res.status(404).json({ success: false, error: 'Tour Guide not found' });
            }
            if (!guide.availability) {
                return res.status(400).json({ success: false, error: 'Selected tour guide is currently booked' });
            }

            // Mark guide as booked
            await TourGuide.findByIdAndUpdate(req.body.tourGuide, { availability: false });
        }

        const reservation = await Reservation.create(req.body);

        // Create Payment record so it displays on the Finance Manager Dashboard
        let paymentCategory = 'Reservation';
        if (req.body.tourGuide) {
            paymentCategory = 'Tour Guide';
        } else if (req.body.vehicle && !req.body.residence) {
            paymentCategory = 'Transport';
        }

        await Payment.create({
            reservation: reservation._id,
            user: req.user._id,
            amount: req.body.totalPrice || 0,
            type: 'Income',
            category: paymentCategory,
            status: 'Pending',
            paymentMethod: req.body.paymentMethod || 'Cash'
        });

        // --- Send Confirmation Email ---
        try {
            // We need to fetch the populated reservation or just use the IDs to construct a generic message
            // To make it nicer, let's construct a meaningful message
            const checkInDate = new Date(req.body.checkIn).toLocaleDateString();
            const checkOutDate = new Date(req.body.checkOut).toLocaleDateString();

            const emailMessage = `
                <h2>Booking Confirmation</h2>
                <p>Dear ${req.user.name},</p>
                <p>Thank you for booking with Horizon Tours. Your reservation has been successfully confirmed!</p>
                
                <h3>Booking Details:</h3>
                <ul>
                    <li><strong>Booking ID:</strong> ${reservation._id}</li>
                    <li><strong>Check-in:</strong> ${checkInDate}</li>
                    <li><strong>Check-out:</strong> ${checkOutDate}</li>
                    <li><strong>Total Price:</strong> LKR ${Number(req.body.totalPrice).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</li>
                </ul>
                
                <p>You can view your full itinerary and manage your booking by logging into your dashboard.</p>
                <br>
                <p>Best regards,</p>
                <p>The Horizon Tours Team</p>
            `;

            await sendEmail({
                email: req.user.email,
                subject: 'Horizon Tours - Booking Confirmation',
                message: 'Your booking has been confirmed.',
                html: emailMessage
            });
        } catch (emailError) {
            console.error('Failed to send confirmation email:', emailError);
            // We don't fail the booking process if the email fails
        }

        res.status(201).json({ success: true, data: reservation });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Cancel reservation
// @route   PUT /api/reservations/:id/cancel
// @access  Private (Customer, Admin)
exports.cancelReservation = async (req, res) => {
    try {
        console.log(`Cancelling reservation: ${req.params.id} by user: ${req.user.id}`);
        let reservation = await Reservation.findById(req.params.id);

        if (!reservation) {
            console.log('Reservation not found');
            return res.status(404).json({ success: false, error: 'Reservation not found' });
        }

        const reqUserId = req.user._id.toString();
        const resUserId = reservation.user.toString();

        console.log(`Comparing User IDs - Reservation User: ${resUserId}, Requesting User: ${reqUserId}`);

        // Make sure user is reservation owner or admin
        if (resUserId !== reqUserId && req.user.role !== 'Admin') {
            console.log('Unauthorized cancellation attempt: ID mismatch');
            return res.status(401).json({
                success: false,
                error: 'Not authorized to cancel this reservation'
            });
        }

        reservation = await Reservation.findByIdAndUpdate(req.params.id, { status: 'Cancelled' }, {
            new: true,
            runValidators: true
        });

        // Restore residency availability if applicable (only if no other active bookings exist)
        if (reservation.residence) {
            const otherBookings = await Reservation.findOne({
                residence: reservation.residence,
                status: { $in: ['Pending', 'Confirmed'] },
                _id: { $ne: reservation._id }
            });
            if (!otherBookings) {
                await Residence.findByIdAndUpdate(reservation.residence, { availability: true });
            }
        }

        // Restore vehicle status if applicable
        if (reservation.vehicle) {
            await Vehicle.findByIdAndUpdate(reservation.vehicle, { status: 'Available' });
        }

        // Restore driver status if applicable
        if (reservation.driver) {
            await Driver.findByIdAndUpdate(reservation.driver, { status: 'Available' });
        }

        // Restore tour guide availability if applicable
        if (reservation.tourGuide) {
            await TourGuide.findByIdAndUpdate(reservation.tourGuide, { availability: true });
        }

        res.status(200).json({ success: true, data: reservation });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Confirm reservation
// @route   PUT /api/reservations/:id/confirm
// @access  Private (Admin, Reservation Manager)
exports.confirmReservation = async (req, res) => {
    try {
        let reservation = await Reservation.findById(req.params.id);

        if (!reservation) {
            return res.status(404).json({ success: false, error: 'Reservation not found' });
        }

        reservation = await Reservation.findByIdAndUpdate(req.params.id, { status: 'Confirmed' }, {
            new: true,
            runValidators: true
        });

        res.status(200).json({ success: true, data: reservation });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};
