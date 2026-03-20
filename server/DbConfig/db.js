const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB connected successfully');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    console.error('   Server will keep running — fix the MONGO_URI in .env and restart.');
    // Do NOT call process.exit(1) — let the server stay up so CORS/routing works
  }
};

module.exports = connectDB;
