const mongoose = require('mongoose');

const drawSchema = new mongoose.Schema({
  month: { type: Number, required: true },
  year: { type: Number, required: true },
  drawnNumbers: { type: [Number], default: [] },
  prizePool: { type: Number, default: 0 },
  charityPool: { type: Number, default: 0 },
  jackpotRollover: { type: Number, default: 0 },
  winners: {
    tier5: [{
      userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      prize: Number,
      verified: { type: Boolean, default: false }
    }],
    tier4: [{
      userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      prize: Number,
      verified: { type: Boolean, default: false }
    }],
    tier3: [{
      userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      prize: Number,
      verified: { type: Boolean, default: false }
    }],
  },
  status: { type: String, enum: ['pending', 'drawn', 'verified'], default: 'pending' },
  drawnAt: { type: Date, default: null },
}, { timestamps: true });

module.exports = mongoose.model('Draw', drawSchema);
