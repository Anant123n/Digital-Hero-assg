const express = require('express');
const router = express.Router();
const { adminMiddleware } = require('../middleware/authMiddleware');
const { getAllUsers, verifyWinner, getDashboardStats, getPendingVerifications } = require('../controllers/adminController');

router.get('/users', adminMiddleware, getAllUsers);
router.put('/verify-winner', adminMiddleware, verifyWinner);
router.get('/stats', adminMiddleware, getDashboardStats);
router.get('/pending-verifications', adminMiddleware, getPendingVerifications);

module.exports = router;
