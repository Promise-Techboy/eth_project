/**
 * User Routes
 * Profile management and user data
 */

const express = require('express');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { auth } = require('../middleware/auth');
const { validateProfileUpdate } = require('../middleware/validation');

const router = express.Router();

// GET /api/user/profile
router.get('/profile', auth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get transaction stats
    const stats = await Transaction.aggregate([
      { $match: { user: user._id, status: 'completed' } },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      }
    ]);

    const statsMap = stats.reduce((acc, s) => {
      acc[s._id] = { total: s.total, count: s.count };
      return acc;
    }, {});

    res.json({
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        emailVerified: user.emailVerified,
        avatar: user.avatar,
        balance: user.balance,
        totalMined: user.totalMined,
        totalWithdrawn: user.totalWithdrawn,
        miningSessions: user.miningSessions,
        theme: user.theme,
        notifications: user.notifications,
        referralCode: user.referralCode,
        referralCount: user.referralCount,
        referralBonusClaimed: user.referralBonusClaimed,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt
      },
      stats: {
        deposits: statsMap.deposit || { total: 0, count: 0 },
        withdrawals: statsMap.withdraw || { total: 0, count: 0 },
        mining: statsMap.mining || { total: 0, count: 0 },
        referrals: statsMap.referral_bonus || { total: 0, count: 0 }
      }
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/user/profile
router.put('/profile', auth, validateProfileUpdate, async (req, res, next) => {
  try {
    const { theme, notifications, avatar, walletAddress } = req.body;
    const updates = {};

    if (theme) updates.theme = theme;
    if (notifications !== undefined) updates.notifications = notifications;
    if (avatar !== undefined) updates.avatar = avatar;
    if (walletAddress) {
      if (!/^0x[a-fA-F0-9]{40}$/.test(walletAddress)) {
        return res.status(400).json({ error: 'Invalid Ethereum wallet address' });
      }
      updates.walletAddress = walletAddress;
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      updates,
      { new: true, runValidators: true }
    );

    res.json({
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        avatar: user.avatar,
        theme: user.theme,
        notifications: user.notifications,
        walletAddress: user.walletAddress
      }
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/user/avatar/:username
router.get('/avatar/:username', async (req, res, next) => {
  try {
    const { username } = req.params;
    const user = await User.findOne({ username });

    if (!user || !user.avatar) {
      // Return default avatar URL
      return res.json({
        avatar: `https://api.dicebear.com/7.x/fun-emoji/svg?seed=${username}&backgroundColor=b6e3f4,c0aede,d1d4f9`
      });
    }

    res.json({ avatar: user.avatar });
  } catch (error) {
    next(error);
  }
});

// POST /api/user/claim-referral-bonus
router.post('/claim-referral-bonus', auth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    if (user.referralBonusClaimed) {
      return res.status(400).json({ error: 'Referral bonus already claimed' });
    }

    if (user.referralCount < 10) {
      return res.status(400).json({ 
        error: `Need ${10 - user.referralCount} more referrals to claim bonus` 
      });
    }

    // Award bonus
    user.balance += 3;
    user.referralBonusClaimed = true;
    await user.save();

    // Create transaction record
    await Transaction.create({
      user: user._id,
      type: 'referral_bonus',
      amount: 3,
      netAmount: 3,
      status: 'completed',
      description: 'Referral bonus claimed (10 referrals)',
      completedAt: new Date()
    });

    res.json({
      message: 'Referral bonus claimed successfully!',
      bonus: 3,
      newBalance: user.balance
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/user/referrals
router.get('/referrals', auth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).populate('referredBy', 'username');
    
    const referrals = await User.find({ referredBy: req.user.id })
      .select('username createdAt');

    res.json({
      referralCode: user.referralCode,
      referralCount: user.referralCount,
      bonusClaimed: user.referralBonusClaimed,
      referrals: referrals.map(r => ({
        username: r.username,
        joinedAt: r.createdAt
      }))
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;