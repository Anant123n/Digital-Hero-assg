const Razorpay = require('razorpay');
const crypto = require('crypto');
const User = require('../models/userModel');
const Transaction = require('../models/transactionModel');

const razorpayInstance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Create Razorpay Order
const paymentRazorpay = async (req, res) => {
  try {
    const userId = req.userId;
    const { planId } = req.body;
    console.log('User:', userId, 'Plan:', planId);

    const userData = await User.findById(userId);
    if (!userData) return res.status(404).json({ success: false, message: 'User not found' });

    let amount, plan;
    switch (planId) {
      case 'monthly':
        plan = 'monthly'; amount = 999; break;
      case 'yearly':
        plan = 'yearly'; amount = 7999; break;
      default:
        return res.status(400).json({ success: false, message: 'Invalid Plan Selected' });
    }

    const date = Date.now();
    const options = {
      amount: amount * 100, // paise
      currency: process.env.CURRENCY || 'INR',
      receipt: `${userId}#${date}`,
    };

    let order;
    try {
      order = await razorpayInstance.orders.create(options);
      console.log('Razorpay order:', order);
    } catch (err) {
      console.error('Razorpay order creation failed:', err);
      return res.status(500).json({ success: false, message: 'Razorpay order creation failed' });
    }

    const transactionData = new Transaction({
      userId,
      plan,
      amount,
      currency: process.env.CURRENCY || 'INR',
      stripeSessionId: order.id, // reuse field to store razorpay order id
      status: 'pending',
      date,
    });

    await transactionData.save();

    res.status(200).json({
      success: true,
      message: 'Order created successfully',
      data: { order, plan, amount },
    });
  } catch (error) {
    console.error('Payment endpoint error:', error);
    res.status(500).json({ success: false, message: 'Error in Payment' });
  }
};

// Verify Razorpay Payment
const verifyRazorpay = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    // Verify signature
    const sign = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(sign.toString())
      .digest('hex');

    if (expectedSign !== razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Invalid signature' });
    }

    // Find transaction by razorpay order id (stored in stripeSessionId field)
    const transactionData = await Transaction.findOne({ stripeSessionId: razorpay_order_id });
    if (!transactionData)
      return res.status(404).json({ success: false, message: 'Transaction not found' });

    if (transactionData.status === 'paid')
      return res.status(400).json({ success: false, message: 'Payment already verified' });

    // Update user subscription
    const endDate = transactionData.plan === 'monthly'
      ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);

    await User.findByIdAndUpdate(transactionData.userId, {
      subscriptionStatus: 'active',
      subscriptionPlan: transactionData.plan,
      subscriptionEndDate: endDate,
    });

    // Mark transaction as paid
    await Transaction.findByIdAndUpdate(transactionData._id, {
      status: 'paid',
      stripePaymentIntentId: razorpay_payment_id,
    });

    res.json({ success: true, message: 'Payment verified successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Error verifying payment' });
  }
};

const getSubscriptionStatus = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('subscriptionStatus subscriptionPlan subscriptionEndDate');
    res.json({ success: true, subscription: user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const cancelSubscription = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.userId, {
      subscriptionStatus: 'cancelled',
      subscriptionPlan: null,
    });
    res.json({ success: true, message: 'Subscription cancelled' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to cancel subscription' });
  }
};

module.exports = { paymentRazorpay, verifyRazorpay, getSubscriptionStatus, cancelSubscription };
