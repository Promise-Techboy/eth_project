/**
 * Mining Routes
 * Handles mining operations and stats
 */

const express = require('express');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { auth } = require('../middleware/auth');

const router = express.Router();

const MINING_INCREMENT = parseFloat(process.env.MINING_INCREMENT) || 0.0001;

// POST /api/mining/start
router.post('/start', auth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    // Check if user has balance to mine
    if (user.balance <= 0) {
      return res.status(400).json({ 
        error: 'Insufficient balance. Please deposit ETH to start mining.' 
      });
    }

    // Increment mining sessions
    user.miningSessions += 1;
    await user.save();

    res.json({
      message: 'Mining session started',
      session: {
        startedAt: new Date(),
        incrementPerSecond: MINING_INCREMENT,
        balance: user.balance
      }
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/mining/stop
router.post('/stop', auth, async (req, res, next) => {
  try {
    const { duration, amount } = req.body;
    const user = await User.findById(req.user.id);

    if (!duration || !amount) {
      return res.status(400).json({ error: 'Duration and amount required' });
    }

    // Update user stats
    user.balance += amount;
    user.totalMined += amount;
    await user.save();

    // Create mining transaction
    await Transaction.create({
      user: user._id,
      type: 'mining',
      amount,
      netAmount: amount,
      status: 'completed',
      miningDuration: duration,
      description: `Mining session - ${duration} seconds`,
      completedAt: new Date()
    });

    res.json({
      message: 'Mining session completed',
      earnings: amount,
      newBalance: user.balance,
      totalMined: user.totalMined
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/mining/stats
router.get('/stats', auth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    // Get mining transactions
    const miningTx = await Transaction.find({
      user: req.user.id,
      type: 'mining',
      status: 'completed'
    }).sort({ createdAt: -1 });

    const totalMined = miningTx.reduce((sum, tx) => sum + tx.amount, 0);
    const totalDuration = miningTx.reduce((sum, tx) => sum + (tx.miningDuration || 0), 0);

    // Calculate average mining speed
    const avgSpeed = totalDuration > 0 
      ? (totalMined / totalDuration * 1000).toFixed(2) 
      : 0;

    res.json({
      currentBalance: user.balance,
      totalMined: user.totalMined,
      totalWithdrawn: user.totalWithdrawn,
      miningSessions: user.miningSessions,
      lastMiningSession: miningTx[0]?.createdAt || null,
      averageSpeed: avgSpeed + ' H/s',
      totalMiningTime: totalDuration + ' seconds'
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/mining/leaderboard
router.get('/leaderboard', async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;

    const topMiners = await User.find({ isActive: true })
      .sort({ totalMined: -1 })
      .limit(parseInt(limit))
      .select('username totalMined miningSessions');

    res.json({
      leaderboard: topMiners.map((u, i) => ({
        rank: i + 1,
        username: u.username,
        totalMined: u.totalMined,
        miningSessions: u.miningSessions
      }))
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;