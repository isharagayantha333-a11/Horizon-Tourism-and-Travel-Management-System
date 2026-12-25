exports.updateReel = async (req, res) => {
    try {
        let reel = await Reel.findById(req.params.id);
        if (!reel) {
            return res.status(404).json({ success: false, error: 'Reel not found' });
        }

        const updateData = {
            description: req.body.description || reel.description
        };

        // If a new file is uploaded
        if (req.file) {
            // Delete old file
            if (reel.videoUrl && reel.videoUrl.startsWith('/uploads/')) {
                const oldFilePath = path.join(__dirname, '..', 'public', reel.videoUrl);
                if (fs.existsSync(oldFilePath)) {
                    try {
                        fs.unlinkSync(oldFilePath);
                    } catch (err) {
                        console.error('Error deleting old file during update:', err);
                    }
                }
            }
            updateData.videoUrl = `/uploads/reels/${req.file.filename}`;
        }

        reel = await Reel.findByIdAndUpdate(req.params.id, updateData, {
            new: true,
            runValidators: true
        });

        res.status(200).json({ success: true, data: reel });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

const Reel = require('../models/Reel');
const fs = require('fs');
const path = require('path');

exports.getReels = async (req, res) => {
    try {
        const reels = await Reel.find().sort({ createdAt: -1 });
        res.status(200).json({ success: true, count: reels.length, data: reels });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

exports.createReel = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, error: 'Please upload a video file' });
        }

        const reelData = {
            videoUrl: `/uploads/reels/${req.file.filename}`,
            description: req.body.description
        };

        console.log('Attempting to create reel with file:', reelData);
        const reel = await Reel.create(reelData);
        console.log('Reel created successfully:', reel._id);
        res.status(201).json({ success: true, data: reel });
    } catch (err) {
        console.error('Error creating reel:', err.message);
        res.status(400).json({ success: false, error: err.message });
    }
};

exports.deleteReel = async (req, res) => {
    try {
        const reel = await Reel.findById(req.params.id);
        if (!reel) {
            return res.status(404).json({ success: false, error: 'Reel not found' });
        }

        // Delete the file from the filesystem if it exists
        if (reel.videoUrl && reel.videoUrl.startsWith('/uploads/')) {
            const filePath = path.join(__dirname, '..', 'public', reel.videoUrl);
            if (fs.existsSync(filePath)) {
                try {
                    fs.unlinkSync(filePath);
                } catch (err) {
                    console.error('Error deleting file:', err);
                }
            }
        }

        await reel.deleteOne();
        res.status(200).json({ success: true, data: {} });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};
