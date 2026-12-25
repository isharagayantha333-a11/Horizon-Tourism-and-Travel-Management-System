const express = require('express');
const { getReels, createReel, deleteReel, updateReel } = require('../controllers/reels');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/', getReels);
router.post('/', protect, authorize('Admin', 'Feedback Manager'), upload.single('video'), createReel);
router.put('/:id', protect, authorize('Admin', 'Feedback Manager'), upload.single('video'), updateReel);
router.delete('/:id', protect, authorize('Admin', 'Feedback Manager'), deleteReel);

module.exports = router;
