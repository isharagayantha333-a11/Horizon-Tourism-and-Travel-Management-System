const mongoose = require('mongoose');

const driverSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please add a driver name']
    },
    phone: {
        type: String,
        required: [true, 'Please add a phone number']
    },
    licenseNumber: {
        type: String,
        required: [true, 'Please add a license number'],
        unique: true
    },
    type: {
        type: String,
        enum: ['Car', 'Van', 'Bike', 'All'],
        default: 'All'
    },
    status: {
        type: String,
        enum: ['Available', 'On Trip', 'Inactive'],
        default: 'Available'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Driver', driverSchema);
