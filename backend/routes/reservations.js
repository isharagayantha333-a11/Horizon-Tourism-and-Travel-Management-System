const express = require('express');
const { getReservations, createReservation, cancelReservation, confirmReservation } = require('../controllers/reservations');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, getReservations);
router.post('/', protect, authorize('Customer'), createReservation);
router.put('/:id/cancel', protect, cancelReservation);
router.put('/:id/confirm', protect, confirmReservation);

module.exports = router;
