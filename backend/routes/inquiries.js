const express = require('express');
const { getInquiries, createInquiry } = require('../controllers/inquiries');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, authorize('Admin', 'Inquiry Manager'), getInquiries);
router.post('/', createInquiry);

module.exports = router;
