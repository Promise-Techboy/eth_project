/**
 * Authentication Routes
 * Handles user registration, login, and logout
 */

const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { validateRegistration, validateLogin } = require('../middleware/validation');
const { auth } = require('../middleware/auth');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
const ADMIN_SECRET = process.env.ADMIN_SECRET || 'admin@1134secret2024';

// Generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, username: user.username, isAdmin: user.isAdmin },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
};

// POST /api/auth/register
router.post('/register', validateRegistration, async (req, res, next) => {
  try {
    const { username, email, password, referralCode, adminSecret } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({
      $or: [{ username }, { email }]
    });

    if (existingUser) {
      return res.status(400).json({
        error: existingUser.username === username 
          ? 'Username already taken' 
          : 'Email already registered'
      });
    }

    // Check if registering as admin
    const isAdmin = adminSecret === ADMIN_SECRET;

    // Check referral code or username
    let referredBy = null;
    if (referralCode) {
      referredBy = await User.findOne({
        $or: [
          { referralCode: referralCode },
          { username: referralCode }
        ]
      });
      if (!referredBy) {
        return res.status(400).json({ error: 'Invalid referral code or username' });
      }
    }

    // Create user
    const user = new User({
      username,
      email,
      password,
      referredBy: referredBy ? referredBy._id : null,
      isAdmin
    });

    await user.save();

    // Generate token
    const token = generateToken(user);

    // If referred, create bonus transaction
    if (referredBy) {
      await Transaction.create({
        user: referredBy._id,
        type: 'referral_bonus',
        amount: 0.5,
        netAmount: 0.5,
        status: 'completed',
        description: `Referral bonus for referring ${username}`,
        completedAt: new Date()
      });

      referredBy.referralCount += 1;
      referredBy.balance += 0.5;
      await referredBy.save();
    }

    res.status(201).json({
      message: 'Registration successful',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        emailVerified: user.emailVerified,
        balance: user.balance,
        avatar: user.avatar,
        referralCode: user.referralCode
      }
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/login
router.post('/login', validateLogin, async (req, res, next) => {
  try {
    const { username, password } = req.body;

    // Find user with password
    const user = await User.findOne({ username }).select('+password');

    if (!user) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({ error: 'Account is deactivated' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate token
    const token = generateToken(user);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        emailVerified: user.emailVerified,
        balance: user.balance,
        avatar: user.avatar,
        theme: user.theme,
        isAdmin: user.isAdmin,
        referralCode: user.referralCode
      }
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  // Client-side token removal, just acknowledge
  res.json({ message: 'Logged out successfully' });
});

// GET /api/auth/verify
router.get('/verify', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      valid: true,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        balance: user.balance,
        avatar: user.avatar,
        theme: user.theme,
        isAdmin: user.isAdmin,
        emailVerified: user.emailVerified
      }
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/verify-email
router.post('/verify-email', auth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.emailVerified) {
      return res.json({ message: 'Email already verified' });
    }

    user.emailVerified = true;
    await user.save();

    res.json({ message: 'Email verified successfully', emailVerified: true });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

// POST /api/auth/create-admin - Create admin user (use once)
router.post('/create-admin', async (req, res) => {
  try {
    const { username, email, password, secret } = req.body;
    
    // Verify the secret key
    if (secret !== 'create-admin-2024') {
      return res.status(403).json({ error: 'Invalid secret key' });
    }

    // Check if user exists
    const existing = await User.findOne({ username });
    if (existing) {
      return res.status(400).json({ error: 'Admin already exists' });
    }

    const admin = new User({
      username,
      email,
      password,
      isAdmin: true,
      balance: 100 // Give admin some starting balance
    });

    await admin.save();

    res.json({ 
      message: 'Admin created successfully',
      admin: { username: admin.username, isAdmin: admin.isAdmin }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});