const User = require('../models/userModel');
const Draw = require('../models/drawModel');
const Transaction = require('../models/transactionModel');

// Run monthly draw (admin only)
const runDraw = async (req, res) => {
  try {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    // Check for existing draw this month
    const existingDraw = await Draw.findOne({ month, year });
    if (existingDraw && existingDraw.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Draw already run for this month' });
    }

    // Get all active subscribers with exactly 5 scores
    const eligibleUsers = await User.find({
      subscriptionStatus: 'active',
      $expr: { $eq: [{ $size: '$scores' }, 5] },
    });

    if (eligibleUsers.length === 0) {
      return res.status(400).json({ success: false, message: 'No eligible players found' });
    }

    // Draw 5 random numbers (1–45 Stableford range)
    const drawnNumbers = [];
    while (drawnNumbers.length < 5) {
      const n = Math.floor(Math.random() * 45) + 1;
      if (!drawnNumbers.includes(n)) drawnNumbers.push(n);
    }

    // Calculate prize pool from subscriptions this month
    const monthlyRevenue = await Transaction.aggregate([
      { $match: { status: 'paid', createdAt: { $gte: new Date(year, month - 1, 1), $lt: new Date(year, month, 1) } } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    const revenue = monthlyRevenue[0]?.total || 0;
    const prizePool = revenue * 0.9; // 90% prize, 10% charity
    const charityPool = revenue * 0.1;

    // Match users against drawn numbers
    const tier5Winners = [], tier4Winners = [], tier3Winners = [];
    for (const user of eligibleUsers) {
      const matchCount = user.scores.filter(s => drawnNumbers.includes(s)).length;
      if (matchCount === 5) tier5Winners.push(user._id);
      else if (matchCount === 4) tier4Winners.push(user._id);
      else if (matchCount === 3) tier3Winners.push(user._id);
    }

    // Rollover jackpot if no tier5 winners
    const previousDraw = await Draw.findOne({ status: { $ne: 'pending' } }).sort({ year: -1, month: -1 });
    const rollover = previousDraw?.jackpotRollover || 0;
    const tier5Pool = prizePool * 0.4 + rollover;
    const tier4Pool = prizePool * 0.35;
    const tier3Pool = prizePool * 0.25;

    const mapWinners = (ids, pool) => ids.map(id => ({
      userId: id,
      prize: pool / (ids.length || 1),
      verified: false,
    }));

    const draw = await Draw.create({
      month,
      year,
      drawnNumbers,
      prizePool,
      charityPool,
      jackpotRollover: tier5Winners.length === 0 ? tier5Pool : 0,
      winners: {
        tier5: mapWinners(tier5Winners, tier5Pool),
        tier4: mapWinners(tier4Winners, tier4Pool),
        tier3: mapWinners(tier3Winners, tier3Pool),
      },
      status: 'drawn',
      drawnAt: new Date(),
    });

    res.json({
      success: true,
      message: 'Draw completed',
      draw,
      drawnNumbers,
      eligiblePlayers: eligibleUsers.length,
    });
  } catch (error) {
    console.error('Draw error:', error);
    res.status(500).json({ success: false, message: 'Draw failed' });
  }
};

const getDrawResults = async (req, res) => {
  try {
    const draws = await Draw.find({ status: { $ne: 'pending' } })
      .sort({ year: -1, month: -1 })
      .populate('winners.tier5.userId winners.tier4.userId winners.tier3.userId', 'name email');
    res.json({ success: true, draws });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getMyWinnings = async (req, res) => {
  try {
    const userId = req.userId;
    const draws = await Draw.find({
      status: { $ne: 'pending' },
      $or: [
        { 'winners.tier5.userId': userId },
        { 'winners.tier4.userId': userId },
        { 'winners.tier3.userId': userId },
      ],
    }).sort({ year: -1, month: -1 });

    const winnings = draws.map(draw => {
      let tier = null, prize = 0;
      if (draw.winners.tier5.some(w => w.userId.toString() === userId)) {
        const w = draw.winners.tier5.find(w => w.userId.toString() === userId);
        tier = 5; prize = w.prize;
      } else if (draw.winners.tier4.some(w => w.userId.toString() === userId)) {
        const w = draw.winners.tier4.find(w => w.userId.toString() === userId);
        tier = 4; prize = w.prize;
      } else if (draw.winners.tier3.some(w => w.userId.toString() === userId)) {
        const w = draw.winners.tier3.find(w => w.userId.toString() === userId);
        tier = 3; prize = w.prize;
      }
      return { month: draw.month, year: draw.year, tier, prize, drawnNumbers: draw.drawnNumbers };
    });

    res.json({ success: true, winnings });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { runDraw, getDrawResults, getMyWinnings };
