const User = require('../models/userModel');

// Submit a new score — rolling last 5 (newest replaces oldest)
const submitScore = async (req, res) => {
  try {
    const { score } = req.body;
    const userId = req.userId;

    if (score === undefined || score < 1 || score > 45) {
      return res.status(400).json({ success: false, message: 'Score must be between 1 and 45 (Stableford)' });
    }

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    if (user.subscriptionStatus !== 'active') {
      return res.status(403).json({ success: false, message: 'Active subscription required to enter scores' });
    }

    let scores = [...user.scores, Number(score)];
    // Keep only the last 5 scores
    if (scores.length > 5) {
      scores = scores.slice(scores.length - 5);
    }

    await User.findByIdAndUpdate(userId, { scores });

    res.json({
      success: true,
      message: `Score ${score} added successfully`,
      scores,
    });
  } catch (error) {
    console.error('Score submit error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getMyScores = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('scores');
    res.json({ success: true, scores: user.scores });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { submitScore, getMyScores };
