/**
 * Admin Routes
 * Administrative functions and analytics
 */

const express = require('express');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Middleware to check admin status
const requireAdmin = async (req, res, next) => {
  if (!req.user.isAdmin) {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};

// GET /api/admin/stats
router.get('/stats', auth, requireAdmin, async (req, res, next) => {
  try {
    // User stats
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    
    // Balance stats
    const balanceStats = await User.aggregate([
      {
        $group: {
          _id: null,
          totalBalance: { $sum: '$balance' },
          avgBalance: { $avg: '$balance' },
          totalMined: { $sum: '$totalMined' },
          totalWithdrawn: { $sum: '$totalWithdrawn' }
        }
      }
    ]);

    // Transaction stats
    const txStats = await Transaction.aggregate([
      { $match: { status: 'completed' } },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      }
    ]);

    const txMap = txStats.reduce((acc, t) => {
      acc[t._id] = { total: t.total, count: t.count };
      return acc;
    }, {});

    // Mining stats
    const miningStats = await Transaction.aggregate([
      { $match: { type: 'mining', status: 'completed' } },
      {
        $group: {
          _id: null,
          totalMined: { $sum: '$amount' },
          totalDuration: { $sum: '$miningDuration' },
          sessionCount: { $sum: 1 }
        }
      }
    ]);

    res.json({
      users: {
        total: totalUsers,
        active: activeUsers,
        inactive: totalUsers - activeUsers
      },
      balances: {
        total: balanceStats[0]?.totalBalance || 0,
        average: balanceStats[0]?.avgBalance || 0,
        totalMined: balanceStats[0]?.totalMined || 0,
        totalWithdrawn: balanceStats[0]?.totalWithdrawn || 0
      },
      transactions: {
        deposits: txMap.deposit || { total: 0, count: 0 },
        withdrawals: txMap.withdraw || { total: 0, count: 0 },
        mining: txMap.mining || { total: 0, count: 0 },
        referrals: txMap.referral_bonus || { total: 0, count: 0 }
      },
      mining: miningStats[0] || { totalMined: 0, totalDuration: 0, sessionCount: 0 }
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/admin/users
router.get('/users', auth, requireAdmin, async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    const query = {};
    
    // Search by username
    if (search) {
      query.username = { $regex: search, $options: 'i' };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    const users = await User.find(query)
      .select('-password')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments(query);

    res.json({
      users: users.map(u => ({
        id: u._id,
        username: u.username,
        email: u.email,
        balance: u.balance,
        totalMined: u.totalMined,
        totalWithdrawn: u.totalWithdrawn,
        miningSessions: u.miningSessions,
        referralCount: u.referralCount,
        isActive: u.isActive,
        isAdmin: u.isAdmin,
        lastLogin: u.lastLogin,
        createdAt: u.createdAt
      })),
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/admin/users/:id
router.get('/users/:id', auth, requireAdmin, async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get recent transactions
    const transactions = await Transaction.find({ user: user._id })
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        balance: user.balance,
        totalMined: user.totalMined,
        totalWithdrawn: user.totalWithdrawn,
        miningSessions: user.miningSessions,
        referralCode: user.referralCode,
        referralCount: user.referralCount,
        isActive: user.isActive,
        isAdmin: user.isAdmin,
        theme: user.theme,
        notifications: user.notifications,
        walletAddress: user.walletAddress,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt
      },
      recentTransactions: transactions.map(t => ({
        id: t._id,
        type: t.type,
        amount: t.amount,
        status: t.status,
        createdAt: t.createdAt
      }))
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/admin/users/:id
router.put('/users/:id', auth, requireAdmin, async (req, res, next) => {
  try {
    const { isActive, isAdmin, balance, addBalance, addMined } = req.body;
    const updates = {};

    if (typeof isActive === 'boolean') updates.isActive = isActive;
    if (typeof isAdmin === 'boolean') updates.isAdmin = isAdmin;

    let user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Handle balance adjustments
    if (addBalance) {
      user.balance += parseFloat(addBalance);
    } else if (balance !== undefined) {
      user.balance = parseFloat(balance);
    }

    // Handle mined ETH adjustments
    if (addMined) {
      user.totalMined += parseFloat(addMined);
      // Optionally, also update balance if desired:
      // user.balance += parseFloat(addMined);
    }

    // Apply other updates
    Object.assign(user, updates);
    await user.save();

    res.json({
      message: 'User updated successfully',
      user: {
        id: user._id,
        username: user.username,
        balance: user.balance,
        totalMined: user.totalMined,
        isActive: user.isActive,
        isAdmin: user.isAdmin
      }
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/admin/users/:id
router.delete('/users/:id', auth, requireAdmin, async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Prevent self-deletion
    if (user._id.toString() === req.user.id) {
      return res.status(400).json({ error: 'Cannot delete your own account' });
    }

    // Soft delete - deactivate instead
    user.isActive = false;
    await user.save();

    res.json({ message: 'User deactivated successfully' });
  } catch (error) {
    next(error);
  }
});

// GET /api/admin/transactions
router.get('/transactions', auth, requireAdmin, async (req, res, next) => {
  try {
    const { page = 1, limit = 50, type, status, userId } = req.query;

    const query = {};
    if (type) query.type = type;
    if (status) query.status = status;
    if (userId) query.user = userId;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const transactions = await Transaction.find(query)
      .populate('user', 'username email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Transaction.countDocuments(query);

    res.json({
      transactions: transactions.map(t => ({
        id: t._id,
        user: t.user ? { id: t.user._id, username: t.user.username } : null,
        type: t.type,
        amount: t.amount,
        fee: t.fee,
        netAmount: t.netAmount,
        status: t.status,
        txHash: t.txHash,
        createdAt: t.createdAt,
        completedAt: t.completedAt
      })),
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/admin/transactions (paginated)
router.get('/transactions', auth, requireAdmin, async (req, res, next) => {
  try {
    const { page = 1, limit = 20, userId, type, status, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    const query = {};
    if (userId) query.user = userId;
    if (type) query.type = type;
    if (status) query.status = status;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };
    const transactions = await Transaction.find(query)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));
    const total = await Transaction.countDocuments(query);
    res.json({
      transactions,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;