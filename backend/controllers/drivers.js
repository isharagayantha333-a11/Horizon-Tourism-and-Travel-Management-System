const Driver = require('../models/Driver');

// @desc    Get all drivers
// @route   GET /api/drivers
// @access  Private
exports.getDrivers = async (req, res) => {
    try {
        let query = {};

        // Allow filtering by status and type
        if (req.query.status) query.status = req.query.status;
        if (req.query.type) query.type = { $in: [req.query.type, 'All'] };

        const drivers = await Driver.find(query);
        res.status(200).json({ success: true, count: drivers.length, data: drivers });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Get single driver
// @route   GET /api/drivers/:id
// @access  Private
exports.getDriver = async (req, res) => {
    try {
        const driver = await Driver.findById(req.params.id);
        if (!driver) return res.status(404).json({ success: false, error: 'Driver not found' });
        res.status(200).json({ success: true, data: driver });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Create new driver
// @route   POST /api/drivers
// @access  Private/Admin/TransportManager
exports.createDriver = async (req, res) => {
    try {
        const driver = await Driver.create(req.body);
        res.status(201).json({ success: true, data: driver });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Update driver
// @route   PUT /api/drivers/:id
// @access  Private/Admin/TransportManager
exports.updateDriver = async (req, res) => {
    try {
        const driver = await Driver.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });
        if (!driver) return res.status(404).json({ success: false, error: 'Driver not found' });
        res.status(200).json({ success: true, data: driver });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Delete driver
// @route   DELETE /api/drivers/:id
// @access  Private/Admin/TransportManager
exports.deleteDriver = async (req, res) => {
    try {
        const driver = await Driver.findByIdAndDelete(req.params.id);
        if (!driver) return res.status(404).json({ success: false, error: 'Driver not found' });
        res.status(200).json({ success: true, data: {} });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};
