const User = require('../models/userModel');
const path = require('path');

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password').populate('charity');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const updateCharity = async (req, res) => {
  try {
    const { charityId } = req.body;
    const user = await User.findByIdAndUpdate(
      req.userId,
      { charity: charityId },
      { new: true }
    ).populate('charity');
    res.json({ success: true, message: 'Charity updated', charity: user.charity });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const uploadWinnerProof = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
    const proofUrl = `/uploads/${req.file.filename}`;
    await User.findByIdAndUpdate(req.userId, {
      winnerProof: proofUrl,
      winnerProofStatus: 'pending'
    });
    res.json({ success: true, message: 'Proof uploaded successfully', url: proofUrl });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Upload failed' });
  }
};

module.exports = { getProfile, updateCharity, uploadWinnerProof };
