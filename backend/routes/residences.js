const express = require('express');
const { getResidences, getResidence, createResidence, updateResidence, deleteResidence } = require('../controllers/residences');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', getResidences);
router.get('/:id', getResidence);

router.use(protect);
router.use(authorize('Admin', 'Reservation Manager'));

router.post('/', createResidence);
router.put('/:id', updateResidence);
router.delete('/:id', deleteResidence);

module.exports = router;
