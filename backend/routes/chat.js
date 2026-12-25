const express = require('express');
const router = express.Router();
const Anthropic = require('@anthropic-ai/sdk');
const Residence = require('../models/Residence');
const Vehicle = require('../models/Vehicle');
const TourGuide = require('../models/TourGuide');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// POST /api/chat
router.post('/', async (req, res) => {
    const { messages, system } = req.body;
    if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: 'messages array is required' });
    }
    try {
        const response = await client.messages.create({
            model: 'claude-sonnet-4-20250514',
            max_tokens: 1000,
            system: system || 'You are Seyla, a helpful Sri Lanka travel assistant.',
            messages
        });
        res.json(response);
    } catch (err) {
        console.error('Anthropic API error:', err.message);
        res.status(500).json({ error: 'AI service unavailable' });
    }
});

// GET /api/chat/listings
router.get('/listings', async (req, res) => {
    try {
        const [hotels, vehicles, guides] = await Promise.all([
            Residence.find({ availability: true }).select('name type location pricePerNight').limit(5),
            Vehicle.find({ status: 'Available' }).select('type model location pricePerDay').limit(5),
            TourGuide.find({ availability: true }).select('name languages experience pricePerDay').limit(5),
        ]);
        res.json({ success: true, hotels, vehicles, guides });
    } catch (err) {
        console.error('Listings error:', err.message);
        res.status(500).json({ error: 'Could not fetch listings' });
    }
});

module.exports = router;