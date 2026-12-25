const Vehicle = require('../models/Vehicle');

exports.getVehicles = async (req, res) => {
    console.log('GET /api/transport called');
    try {
        let query = {};
        if (req.query.type) {
            query.type = req.query.type;
        }
        const vehicles = await Vehicle.find(query);
        res.status(200).json({ success: true, count: vehicles.length, data: vehicles });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

exports.createVehicle = async (req, res) => {
    console.log('--- CREATE VEHICLE ---');
    console.log('Body:', req.body);
    console.log('File:', req.file);
    try {
        const { type, model, plateNumber, location, pricePerDay, status, driverName } = req.body;
        
        const vehicleData = {
            type,
            model,
            plateNumber,
            location,
            pricePerDay: Number(pricePerDay),
            status,
            driverName: driverName || 'Unassigned'
        };

        if (req.files && req.files.length > 0) {
            const imageFile = req.files.find(f => f.fieldname === 'image') || req.files[0];
            vehicleData.image = `/uploads/vehicles/${imageFile.filename}`;
        }

        const vehicle = await Vehicle.create(vehicleData);
        res.status(201).json({ success: true, data: vehicle });
    } catch (err) {
        console.error('Create error:', err.message);
        res.status(400).json({ success: false, error: err.message });
    }
};
exports.updateVehicle = async (req, res) => {
    console.log('--- UPDATE VEHICLE ---');
    console.log('Body:', req.body);
    console.log('File:', req.file);
    try {
        const { type, model, plateNumber, location, pricePerDay, status, driverName } = req.body;
        
        const vehicleData = {
            type,
            model,
            plateNumber,
            location,
            pricePerDay: pricePerDay ? Number(pricePerDay) : undefined,
            status,
            driverName
        };

        // Remove undefined fields
        Object.keys(vehicleData).forEach(key => vehicleData[key] === undefined && delete vehicleData[key]);

        if (req.files && req.files.length > 0) {
            const imageFile = req.files.find(f => f.fieldname === 'image') || req.files[0];
            vehicleData.image = `/uploads/vehicles/${imageFile.filename}`;
        }

        const vehicle = await Vehicle.findByIdAndUpdate(req.params.id, vehicleData, {
            new: true,
            runValidators: true
        });

        if (!vehicle) {
            return res.status(404).json({ success: false, error: 'Vehicle not found' });
        }
        res.status(200).json({ success: true, data: vehicle });
    } catch (err) {
        console.error('Update error:', err.message);
        res.status(400).json({ success: false, error: err.message });
    }
};

exports.deleteVehicle = async (req, res) => {
    try {
        const vehicle = await Vehicle.findByIdAndDelete(req.params.id);
        if (!vehicle) {
            return res.status(404).json({ success: false, error: 'Vehicle not found' });
        }
        res.status(200).json({ success: true, data: {} });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};
