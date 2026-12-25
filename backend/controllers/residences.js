const Residence = require('../models/Residence');

// @desc    Get all residences
// @route   GET /api/residences
// @access  Public
exports.getResidences = async (req, res) => {
    try {
        const residences = await Residence.find();
        res.status(200).json({ success: true, count: residences.length, data: residences });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Get single residence
// @route   GET /api/residences/:id
// @access  Public
exports.getResidence = async (req, res) => {
    try {
        const residence = await Residence.findById(req.params.id);
        if (!residence) {
            return res.status(404).json({ success: false, error: 'Residence not found' });
        }
        res.status(200).json({ success: true, data: residence });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Create residence
// @route   POST /api/residences
// @access  Private (Reservation Manager, Admin)
exports.createResidence = async (req, res) => {
    try {
        const residence = await Residence.create(req.body);
        res.status(201).json({ success: true, data: residence });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Update residence
// @route   PUT /api/residences/:id
// @access  Private (Reservation Manager, Admin)
exports.updateResidence = async (req, res) => {
    try {
        const residence = await Residence.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });
        if (!residence) {
            return res.status(404).json({ success: false, error: 'Residence not found' });
        }
        res.status(200).json({ success: true, data: residence });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Delete residence
// @route   DELETE /api/residences/:id
// @access  Private (Reservation Manager, Admin)
exports.deleteResidence = async (req, res) => {
    try {
        const residence = await Residence.findByIdAndDelete(req.params.id);
        if (!residence) {
            return res.status(404).json({ success: false, error: 'Residence not found' });
        }

        // Cancel all active reservations linked to this residence so they disappear from the calendar
        const Reservation = require('../models/Reservation');
        await Reservation.updateMany(
            { residence: req.params.id, status: { $in: ['Pending', 'Confirmed'] } },
            { status: 'Cancelled' }
        );

        res.status(200).json({ success: true, data: {} });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};
