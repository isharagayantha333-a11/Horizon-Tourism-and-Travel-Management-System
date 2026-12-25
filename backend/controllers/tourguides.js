const TourGuide = require('../models/TourGuide');

exports.getTourGuides = async (req, res) => {
    try {
        const guides = await TourGuide.find();
        res.status(200).json({ success: true, count: guides.length, data: guides });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

exports.createTourGuide = async (req, res) => {
    try {
        const { name, languages, experience, pricePerDay, phone, email, availability, description } = req.body;
        
        const guideData = {
            name,
            languages: typeof languages === 'string' ? JSON.parse(languages) : languages,
            experience: Number(experience),
            pricePerDay: Number(pricePerDay),
            phone,
            email,
            availability: availability === 'true' || availability === true,
            description
        };

        if (req.files && req.files.length > 0) {
            const imageFile = req.files.find(f => f.fieldname === 'image') || req.files[0];
            guideData.image = `/uploads/guides/${imageFile.filename}`;
        }

        const guide = await TourGuide.create(guideData);
        res.status(201).json({ success: true, data: guide });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

exports.updateTourGuide = async (req, res) => {
    try {
        const { name, languages, experience, pricePerDay, phone, email, availability, description } = req.body;
        
        const guideData = {
            name,
            languages: languages ? (typeof languages === 'string' ? JSON.parse(languages) : languages) : undefined,
            experience: experience ? Number(experience) : undefined,
            pricePerDay: pricePerDay ? Number(pricePerDay) : undefined,
            phone,
            email,
            availability: availability !== undefined ? (availability === 'true' || availability === true) : undefined,
            description
        };

        // Remove undefined fields
        Object.keys(guideData).forEach(key => guideData[key] === undefined && delete guideData[key]);

        if (req.files && req.files.length > 0) {
            const imageFile = req.files.find(f => f.fieldname === 'image') || req.files[0];
            guideData.image = `/uploads/guides/${imageFile.filename}`;
        }

        const guide = await TourGuide.findByIdAndUpdate(req.params.id, guideData, {
            new: true,
            runValidators: true
        });

        if (!guide) {
            return res.status(404).json({ success: false, error: 'Tour guide not found' });
        }

        res.status(200).json({ success: true, data: guide });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

exports.deleteTourGuide = async (req, res) => {
    try {
        const guide = await TourGuide.findByIdAndDelete(req.params.id);

        if (!guide) {
            return res.status(404).json({ success: false, error: 'Tour guide not found' });
        }

        res.status(200).json({ success: true, data: {} });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};
