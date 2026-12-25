const mongoose = require('mongoose');

const reelSchema = new mongoose.Schema({
    videoUrl: {
        type: String,
        required: [true, 'Please upload a video reel']
    },
    description: {
        type: String,
        required: [true, 'Please add a description']
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Reel', reelSchema);
