const User = require('../models/userModel');
const Transaction = require('../models/transactionModel');
const Draw = require('../models/drawModel');
const Charity = require('../models/charityModel');

const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').populate('charity', 'name');
    res.json({ success: true, users });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const verifyWinner = async (req, res) => {
  try {
    const { userId, status } = req.body;
    await User.findByIdAndUpdate(userId, { winnerProofStatus: status });
    res.json({ success: true, message: `Winner proof ${status}` });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'user' });
    const activeSubscribers = await User.countDocuments({ subscriptionStatus: 'active' });
    const totalCharities = await Charity.countDocuments({ active: true });
    const totalDraws = await Draw.countDocuments({ status: { $ne: 'pending' } });
    const pendingVerifications = await User.countDocuments({ winnerProofStatus: 'pending' });
    const revenueData = await Transaction.aggregate([
      { $match: { status: 'paid' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    const totalRevenue = revenueData[0]?.total || 0;

    res.json({
      success: true,
      stats: { totalUsers, activeSubscribers, totalCharities, totalDraws, pendingVerifications, totalRevenue },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getPendingVerifications = async (req, res) => {
  try {
    const users = await User.find({ winnerProofStatus: 'pending' }).select('-password').populate('charity', 'name');
    res.json({ success: true, users });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getAllUsers, verifyWinner, getDashboardStats, getPendingVerifications };
