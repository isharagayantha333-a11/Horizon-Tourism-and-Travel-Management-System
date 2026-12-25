const mongoose = require('mongoose');

const residenceSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please add a name'],
        trim: true
    },
    type: {
        type: String,
        enum: ['Hotel', 'Resort', 'Homestay'],
        required: [true, 'Please add a type']
    },
    location: {
        type: String,
        required: [true, 'Please add a location']
    },
    description: {
        type: String,
        required: [true, 'Please add a description']
    },
    pricePerNight: {
        type: Number,
        required: [true, 'Please add a price']
    },
    amenities: [String],
    availability: {
        type: Boolean,
        default: true
    },
    image: {
        type: String,
        default: 'no-photo.jpg'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Residence', residenceSchema);
