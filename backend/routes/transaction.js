/**
 * Transaction Routes
 * Handles deposits and withdrawals
 */

const express = require('express');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { auth } = require('../middleware/auth');
const { validateETHAddress, validateAmount } = require('../middleware/validation');

const router = express.Router();

const MIN_DEPOSIT = parseFloat(process.env.MIN_DEPOSIT) || 0.5;
const MAX_DEPOSIT = parseFloat(process.env.MAX_DEPOSIT) || 100;
const MIN_WITHDRAWAL = parseFloat(process.env.MIN_WITHDRAWAL) || 30;
const DEPOSIT_ADDRESS = process.env.DEPOSIT_ADDRESS || '0xd839918308157c912D51085A9eF87F5f3df82a77';

// GET /api/transaction/deposit-address
router.get('/deposit-address', auth, (req, res) => {
  res.json({
    address: DEPOSIT_ADDRESS,
    minDeposit: MIN_DEPOSIT,
    maxDeposit: MAX_DEPOSIT,
    network: 'Ethereum Mainnet'
  });
});

// POST /api/transaction/deposit
router.post('/deposit', auth, validateAmount, async (req, res, next) => {
  try {
    const { amount, txHash } = req.body;

    // Validate amount
    if (amount < MIN_DEPOSIT) {
      return res.status(400).json({ 
        error: `Minimum deposit is ${MIN_DEPOSIT} ETH` 
      });
    }

    if (amount > MAX_DEPOSIT) {
      return res.status(400).json({ 
        error: `Maximum deposit is ${MAX_DEPOSIT} ETH` 
      });
    }

    // Create pending transaction
    const transaction = await Transaction.create({
      user: req.user.id,
      type: 'deposit',
      amount,
      netAmount: amount,
      status: 'pending',
      txHash: txHash || null,
      description: `Deposit of ${amount} ETH`
    });

    // In production, you would verify the txHash on the blockchain
    // For now, we'll auto-complete deposits (simulated)
    if (txHash) {
      transaction.status = 'completed';
      transaction.completedAt = new Date();
      await transaction.save();

      // Update user balance
      const user = await User.findById(req.user.id);
      user.balance += amount;
      await user.save();
    }

    res.json({
      message: txHash ? 'Deposit recorded and confirmed' : 'Deposit initiated',
      transaction: {
        id: transaction._id,
        type: transaction.type,
        amount: transaction.amount,
        status: transaction.status,
        txHash: transaction.txHash,
        createdAt: transaction.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/transaction/withdraw
router.post('/withdraw', auth, validateETHAddress, validateAmount, async (req, res, next) => {
  try {
    const { amount, address } = req.body;

    const user = await User.findById(req.user.id);

    // Check balance
    if (user.balance < amount) {
      return res.status(400).json({ error: 'Insufficient balance' });
    }

    // Validate minimum withdrawal
    if (amount < MIN_WITHDRAWAL) {
      return res.status(400).json({ 
        error: `Minimum withdrawal is ${MIN_WITHDRAWAL} ETH` 
      });
    }

    // Calculate fee (1% gas fee)
    const fee = amount * 0.01;
    const netAmount = amount - fee;

    // Create transaction
    const transaction = await Transaction.create({
      user: req.user.id,
      type: 'withdraw',
      amount,
      fee,
      netAmount,
      status: 'pending',
      walletAddress: address,
      description: `Withdrawal of ${amount} ETH to ${address}`
    });

    // Deduct from balance
    user.balance -= amount;
    user.totalWithdrawn += amount;
    await user.save();

    // In production, you would initiate blockchain transaction here
    // For simulation, we'll complete it
    transaction.status = 'completed';
    transaction.txHash = '0x' + Array(64).fill(0).map(() => 
      Math.floor(Math.random() * 16).toString(16)
    ).join('');
    transaction.completedAt = new Date();
    await transaction.save();

    res.json({
      message: 'Withdrawal processed successfully',
      transaction: {
        id: transaction._id,
        type: transaction.type,
        amount: transaction.amount,
        fee: transaction.fee,
        netAmount: transaction.netAmount,
        status: transaction.status,
        txHash: transaction.txHash,
        createdAt: transaction.createdAt
      },
      newBalance: user.balance
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/transaction/history
router.get('/history', auth, async (req, res, next) => {
  try {
    const { type, status, limit = 50, skip = 0 } = req.query;

    const query = { user: req.user.id };
    if (type) query.type = type;
    if (status) query.status = status;

    const transactions = await Transaction.find(query)
      .sort({ createdAt: -1 })
      .skip(parseInt(skip))
      .limit(parseInt(limit));

    const total = await Transaction.countDocuments(query);

    res.json({
      transactions: transactions.map(t => ({
        id: t._id,
        type: t.type,
        amount: t.amount,
        fee: t.fee,
        netAmount: t.netAmount,
        status: t.status,
        txHash: t.txHash,
        description: t.description,
        createdAt: t.createdAt,
        completedAt: t.completedAt
      })),
      pagination: {
        total,
        limit: parseInt(limit),
        skip: parseInt(skip),
        hasMore: parseInt(skip) + transactions.length < total
      }
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/transaction/:id
router.get('/:id', auth, async (req, res, next) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    res.json({
      transaction: {
        id: transaction._id,
        type: transaction.type,
        amount: transaction.amount,
        fee: transaction.fee,
        netAmount: transaction.netAmount,
        status: transaction.status,
        txHash: transaction.txHash,
        walletAddress: transaction.walletAddress,
        description: transaction.description,
        createdAt: transaction.createdAt,
        completedAt: transaction.completedAt
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;