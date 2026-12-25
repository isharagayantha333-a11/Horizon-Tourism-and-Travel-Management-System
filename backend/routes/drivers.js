const express = require('express');
const {
    getDrivers,
    getDriver,
    createDriver,
    updateDriver,
    deleteDriver
} = require('../controllers/drivers');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.route('/')
    .get(getDrivers)
    .post(protect, authorize('Admin', 'Transport Manager'), createDriver);

router.route('/:id')
    .get(protect, getDriver)
    .put(protect, authorize('Admin', 'Transport Manager'), updateDriver)
    .delete(protect, authorize('Admin', 'Transport Manager'), deleteDriver);

module.exports = router;
