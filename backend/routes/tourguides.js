const express = require('express');
const { getTourGuides, createTourGuide, updateTourGuide, deleteTourGuide } = require('../controllers/tourguides');
const { protect, authorize } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure Multer Storage for Tour Guides
const storage = multer.diskStorage({
    destination: 'public/uploads/guides',
    filename: function (req, file, cb) {
        cb(null, `guide-${Date.now()}${path.extname(file.originalname)}`);
    }
});

// Ensure directory exists
const dir = 'public/uploads/guides';
if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
}

const upload = multer({ 
    storage: storage
});

const router = express.Router();

router.get('/', getTourGuides);
router.post('/', protect, authorize('Admin', 'Tour Guide Manager'), upload.any(), createTourGuide);
router.put('/:id', protect, authorize('Admin', 'Tour Guide Manager'), upload.any(), updateTourGuide);
router.delete('/:id', protect, authorize('Admin', 'Tour Guide Manager'), deleteTourGuide);

module.exports = router;
