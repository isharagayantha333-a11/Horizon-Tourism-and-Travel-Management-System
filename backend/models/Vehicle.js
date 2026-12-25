const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ['Car', 'Van', 'Bike'],
        required: [true, 'Please add a vehicle type']
    },
    model: {
        type: String,
        required: [true, 'Please add a model name']
    },
    plateNumber: {
        type: String,
        required: [true, 'Please add a plate number'],
        unique: true
    },
    driverName: {
        type: String,
        default: 'Unassigned'
    },
    status: {
        type: String,
        enum: ['Available', 'Booked', 'Maintenance'],
        default: 'Available'
    },
    pricePerDay: {
        type: Number,
        required: true
    },
    location: {
        type: String,
        required: [true, 'Please add a location']
    },
    image: {
        type: String,
        default: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&q=80&w=800'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Vehicle', vehicleSchema);
