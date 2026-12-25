const express = require('express');
const { getFeedback, createFeedback, deleteFeedback } = require('../controllers/feedback');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', getFeedback);
router.post('/', protect, authorize('Customer'), createFeedback);
router.delete('/:id', protect, authorize('Admin', 'Feedback Manager', 'Customer'), deleteFeedback);

module.exports = router;
