const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  subscriptionStatus: { type: String, enum: ['active', 'inactive', 'cancelled'], default: 'inactive' },
  subscriptionPlan: { type: String, enum: ['monthly', 'yearly', null], default: null },
  stripeCustomerId: { type: String, default: null },
  stripeSubscriptionId: { type: String, default: null },
  subscriptionEndDate: { type: Date, default: null },
  charity: { type: mongoose.Schema.Types.ObjectId, ref: 'Charity', default: null },
  scores: { type: [Number], default: [] },
  winnerProof: { type: String, default: null },
  winnerProofStatus: { type: String, enum: ['none', 'pending', 'approved', 'rejected'], default: 'none' },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
