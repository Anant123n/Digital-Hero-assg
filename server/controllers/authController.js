const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');

const register = async (req, res) => {
  console.log('\n📝 [REGISTER] Request received');
  console.log('[REGISTER] Body:', JSON.stringify(req.body, null, 2));

  try {
    const { name, email, password, charityId } = req.body;

    if (!name || !email || !password) {
      console.log('[REGISTER] ❌ Missing fields:', { name: !!name, email: !!email, password: !!password });
      return res.status(400).json({ success: false, message: 'All fields required' });
    }

    console.log('[REGISTER] Checking if email exists:', email);
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log('[REGISTER] ❌ Email already exists:', email);
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    console.log('[REGISTER] Hashing password...');
    const hashedPassword = await bcrypt.hash(password, 12);

    const user = new User({
      name,
      email,
      password: hashedPassword,
      charity: charityId || null,
    });

    console.log('[REGISTER] Saving user to DB...');
    await user.save();
    console.log('[REGISTER] ✅ User saved with ID:', user._id);

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    console.log('[REGISTER] ✅ Token generated successfully');

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        subscriptionStatus: user.subscriptionStatus,
        charity: user.charity,
        scores: user.scores,
      },
    });
  } catch (error) {
    console.error('[REGISTER] 🔥 ERROR:', error.message);
    console.error('[REGISTER] Stack:', error.stack);
    res.status(500).json({ success: false, message: 'Server error during registration' });
  }
};

const login = async (req, res) => {
  console.log('\n🔐 [LOGIN] Request received');
  console.log('[LOGIN] Body:', JSON.stringify({ email: req.body.email, password: '***' }, null, 2));

  try {
    const { email, password } = req.body;

    if (!email || !password) {
      console.log('[LOGIN] ❌ Missing fields:', { email: !!email, password: !!password });
      return res.status(400).json({ success: false, message: 'Email and password required' });
    }

    console.log('[LOGIN] Looking up user:', email);
    const user = await User.findOne({ email }).populate('charity');
    if (!user) {
      console.log('[LOGIN] ❌ User not found:', email);
      return res.status(400).json({ success: false, message: 'Invalid credentials' });
    }
    console.log('[LOGIN] ✅ User found:', user._id, '| Role:', user.role);

    console.log('[LOGIN] Comparing password...');
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.log('[LOGIN] ❌ Password mismatch for:', email);
      return res.status(400).json({ success: false, message: 'Invalid credentials' });
    }
    console.log('[LOGIN] ✅ Password matched');

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    console.log('[LOGIN] ✅ Login successful for:', email);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        subscriptionStatus: user.subscriptionStatus,
        subscriptionPlan: user.subscriptionPlan,
        charity: user.charity,
        scores: user.scores,
      },
    });
  } catch (error) {
    console.error('[LOGIN] 🔥 ERROR:', error.message);
    console.error('[LOGIN] Stack:', error.stack);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
};

module.exports = { register, login };
