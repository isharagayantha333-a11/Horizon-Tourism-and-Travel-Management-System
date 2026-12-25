const express = require('express');
const { getVehicles, createVehicle, updateVehicle, deleteVehicle } = require('../controllers/transport');
const { protect, authorize } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure Multer Storage
const storage = multer.diskStorage({
    destination: 'public/uploads/vehicles',
    filename: function (req, file, cb) {
        cb(null, `vehicle-${Date.now()}${path.extname(file.originalname)}`);
    }
});

// Ensure directory exists
const dir = 'public/uploads/vehicles';
if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
}

const upload = multer({ 
    storage: storage
});

const router = express.Router();

// Public routes
router.get('/', getVehicles);

// Protected routes
router.post('/', upload.any(), protect, authorize('Admin', 'Transport Manager'), createVehicle);
router.put('/:id', upload.any(), protect, authorize('Admin', 'Transport Manager'), updateVehicle);
router.delete('/:id', protect, authorize('Admin', 'Transport Manager'), deleteVehicle);

module.exports = router;
