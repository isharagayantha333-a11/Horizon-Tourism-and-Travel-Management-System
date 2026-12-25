const express = require('express');
const { getPayments, getFinanceStats, createPayment, sendReceipt, rejectPayment, deletePayment } = require('../controllers/finance');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, authorize('Admin', 'Finance Manager'), getPayments);
router.post('/', protect, authorize('Admin', 'Finance Manager'), createPayment);
router.get('/stats', protect, authorize('Admin', 'Finance Manager'), getFinanceStats);
router.put('/:id', protect, authorize('Admin', 'Finance Manager'), require('../controllers/finance').updatePayment);
router.put('/:id/reject', protect, authorize('Admin', 'Finance Manager'), rejectPayment);
router.post('/:id/receipt', protect, authorize('Admin', 'Finance Manager'), sendReceipt);
router.delete('/:id', protect, authorize('Admin', 'Finance Manager'), deletePayment);

module.exports = router;
