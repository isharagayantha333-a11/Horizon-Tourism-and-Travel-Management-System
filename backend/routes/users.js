const express = require('express');
const { getUsers, deleteUser } = require('../controllers/users');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.route('/')
    .get(protect, authorize('Admin'), getUsers);

router.route('/:id')
    .delete(protect, authorize('Admin'), deleteUser);

module.exports = router;
