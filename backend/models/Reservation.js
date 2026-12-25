const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
    residence: {
        type: mongoose.Schema.ObjectId,
        ref: 'Residence',
        required: false
    },
    vehicle: {
        type: mongoose.Schema.ObjectId,
        ref: 'Vehicle',
        required: false
    },
    driver: {
        type: mongoose.Schema.ObjectId,
        ref: 'Driver',
        required: false
    },
    tourGuide: {
        type: mongoose.Schema.ObjectId,
        ref: 'TourGuide',
        required: false
    },
    user: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    customerName: String,
    idNo: String,
    email: String,
    phone: String,
    checkIn: {
        type: Date,
        required: [true, 'Please add a check-in date']
    },
    checkOut: {
        type: Date,
        required: [true, 'Please add a check-out date']
    },
    totalPrice: {
        type: Number,
        required: true
    },
    guests: {
        type: Number,
        default: 1
    },
    status: {
        type: String,
        enum: ['Pending', 'Confirmed', 'Cancelled'],
        default: 'Pending'
    },
    paymentMethod: {
        type: String,
        enum: ['Cash', 'Card'],
        default: 'Cash'
    },
    cardHolder: String, // Added for Credit Card Payment
    cardNumber: String, // Added for Credit Card Payment
    cardExpiry: String, // Added for Credit Card Payment
    cardCVV: String
}, { timestamps: true });

module.exports = mongoose.model('Reservation', reservationSchema);
