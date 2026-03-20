const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/authMiddleware');
const {
  paymentRazorpay,
  verifyRazorpay,
  getSubscriptionStatus,
  cancelSubscription,
} = require('../controllers/subscriptionController');

// Matching the user's provided route pattern: /api/users/pay-razor & /api/users/verify-razor
// Also available under /api/subscription for frontend subscription management
router.post('/pay-razor', authMiddleware, paymentRazorpay);
router.post('/verify-razor', authMiddleware, verifyRazorpay);
router.get('/status', authMiddleware, getSubscriptionStatus);
router.post('/cancel', authMiddleware, cancelSubscription);

module.exports = router;
