const mongoose = require('mongoose');

const charitySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  website: { type: String, default: '' },
  logoUrl: { type: String, default: '' },
  category: { type: String, default: 'General' },
  active: { type: Boolean, default: true },
  totalReceived: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Charity', charitySchema);
