const mongoose = require('mongoose');

const tourGuideSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please add a name'],
        validate: {
            validator: function(v) {
                return !/\d/.test(v); // Rule: Name cannot contain numbers
            },
            message: 'Name cannot contain numbers'
        }
    },
    languages: [String],
    experience: {
        type: Number, // years
        required: true,
        min: [0.1, 'Experience must be greater than zero'] // Rule: Experience > 0
    },
    availability: {
        type: Boolean,
        default: true
    },
    description: String,
    pricePerDay: {
        type: Number,
        required: true,
        min: [0, 'Price cannot be negative'] // Rule: Price >= 0 (must be double)
    },
    phone: {
        type: String,
        required: [true, 'Please add a phone number']
    },
    email: {
        type: String,
        required: [true, 'Please add an email'],
        match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please add a valid email']
    },
    image: {
        type: String,
        default: ''
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('TourGuide', tourGuideSchema);
