const Feedback = require('../models/Feedback');

exports.getFeedback = async (req, res) => {
    try {
        const feedback = await Feedback.find()
            .populate('user', 'name')
            .populate('residence', '_id name location')
            .sort({ createdAt: -1 });
        res.status(200).json({ success: true, count: feedback.length, data: feedback });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

exports.createFeedback = async (req, res) => {
    try {
        req.body.user = req.user.id;
        const feedback = await Feedback.create(req.body);
        res.status(201).json({ success: true, data: feedback });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

exports.deleteFeedback = async (req, res) => {
    try {
        console.log('Received delete request for feedback ID:', req.params.id);
        const feedback = await Feedback.findById(req.params.id);

        if (!feedback) {
            console.log('Feedback not found:', req.params.id);
            return res.status(404).json({ success: false, error: 'Feedback not found' });
        }

        // Check ownership/role for deletion
        const isOwner = feedback.user.toString() === req.user.id;
        const isAdmin = req.user.role === 'Admin';
        const isManager = req.user.role === 'Feedback Manager';

        if (!isOwner && !isAdmin && !isManager) {
            return res.status(401).json({ success: false, error: 'Not authorized to delete this review' });
        }

        await feedback.deleteOne();
        console.log('Feedback deleted successfully');

        res.status(200).json({ success: true, data: {} });
    } catch (err) {
        console.error('Error deleting feedback:', err.message);
        res.status(400).json({ success: false, error: err.message });
    }
};
