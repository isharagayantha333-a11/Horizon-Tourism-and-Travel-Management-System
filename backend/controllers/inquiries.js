const Inquiry = require('../models/Inquiry');

exports.getInquiries = async (req, res) => {
    try {
        const inquiries = await Inquiry.find().populate('user', 'name email');
        res.status(200).json({ success: true, count: inquiries.length, data: inquiries });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

exports.createInquiry = async (req, res) => {
    try {
        const inquiry = await Inquiry.create(req.body);
        res.status(201).json({ success: true, data: inquiry });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};
