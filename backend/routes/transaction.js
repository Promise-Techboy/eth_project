/**
 * Transaction Routes
 * Handles deposits and withdrawals
 */

const express = require('express');
const { ethers } = require('ethers');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { auth } = require('../middleware/auth');
const { validateETHAddress, validateAmount } = require('../middleware/validation');

const NODE_ENV = process.env.NODE_ENV || 'development';
const router = express.Router();

const MIN_DEPOSIT = parseFloat(process.env.MIN_DEPOSIT) || 0.5;
const MAX_DEPOSIT = parseFloat(process.env.MAX_DEPOSIT) || 100;
const MIN_WITHDRAWAL = parseFloat(process.env.MIN_WITHDRAWAL) || 30;
const DEPOSIT_ADDRESS = process.env.DEPOSIT_ADDRESS;
const ETHEREUM_RPC_URL = process.env.ETHEREUM_RPC_URL || '';

if (NODE_ENV === 'production' && !ETHEREUM_RPC_URL) {
  throw new Error('ETHEREUM_RPC_URL environment variable is required in production');
}

const provider = ETHEREUM_RPC_URL
  ? new ethers.providers.JsonRpcProvider(ETHEREUM_RPC_URL)
  : ethers.getDefaultProvider('mainnet');

const normalizeAddress = (address) => {
  try {
    return ethers.utils.getAddress(address);
  } catch (error) {
    return null;
  }
};

const verifyEthereumDeposit = async (txHash, expectedAddress, expectedAmount) => {
  const normalizedAddress = normalizeAddress(expectedAddress);
  if (!normalizedAddress) {
    throw new Error('Invalid deposit address configuration');
  }

  if (!/^0x([A-Fa-f0-9]{64})$/.test(txHash)) {
    throw new Error('Invalid transaction hash format');
  }

  const tx = await provider.getTransaction(txHash);
  if (!tx) {
    throw new Error('Transaction not found on the network');
  }

  if (!tx.to || normalizeAddress(tx.to) !== normalizedAddress) {
    throw new Error('Transaction destination does not match deposit address');
  }

  const receipt = await provider.getTransactionReceipt(txHash);
  if (!receipt || receipt.status !== 1 || receipt.blockNumber === null) {
    throw new Error('Transaction not confirmed or failed');
  }

  const sentAmount = ethers.utils.parseEther(expectedAmount.toString());
  if (!tx.value || !tx.value.eq(sentAmount)) {
    throw new Error('Transaction amount does not match deposit amount');
  }

  return {
    blockNumber: receipt.blockNumber,
    confirmations: receipt.confirmations || 0,
    from: tx.from,
    to: tx.to,
    hash: txHash
  };
};

let depositAddress = DEPOSIT_ADDRESS;
if (!depositAddress) {
  if (NODE_ENV === 'production') {
    throw new Error('DEPOSIT_ADDRESS environment variable is required in production');
  }
  console.warn('WARNING: DEPOSIT_ADDRESS is not configured. Using placeholder address in development only.');
  depositAddress = '0xd839918308157c912D51085A9eF87F5f3df82a77';
}

const normalizedDepositAddress = normalizeAddress(depositAddress);
if (!normalizedDepositAddress) {
  throw new Error('Invalid DEPOSIT_ADDRESS configuration');
}

// GET /api/transaction/deposit-address
router.get('/deposit-address', auth, (req, res) => {
  res.json({
    address: normalizedDepositAddress,
    minDeposit: MIN_DEPOSIT,
    maxDeposit: MAX_DEPOSIT,
    network: 'Ethereum Mainnet'
  });
});

// POST /api/transaction/deposit
router.post('/deposit', auth, validateAmount, async (req, res, next) => {
  try {
    const amount = req.amount;
    const txHash = req.body.txHash;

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

    if (txHash) {
      // Prevent duplicate deposit records for same transaction hash
      const existingTx = await Transaction.findOne({ txHash });
      if (existingTx) {
        return res.status(400).json({ error: 'This transaction hash has already been processed' });
      }

      const verification = await verifyEthereumDeposit(txHash, DEPOSIT_ADDRESS, amount);

      const transaction = await Transaction.create({
        user: req.user.id,
        type: 'deposit',
        amount,
        netAmount: amount,
        status: 'completed',
        txHash,
        description: `Deposit of ${amount} ETH`,
        metadata: {
          blockNumber: verification.blockNumber,
          confirmations: verification.confirmations,
          from: verification.from,
          to: verification.to
        },
        completedAt: new Date()
      });

      const user = await User.findById(req.user.id);
      user.balance += amount;
      await user.save();

      return res.json({
        message: 'Deposit verified and completed',
        transaction: {
          id: transaction._id,
          type: transaction.type,
          amount: transaction.amount,
          status: transaction.status,
          txHash: transaction.txHash,
          createdAt: transaction.createdAt
        }
      });
    }

    // Create pending transaction when no txHash is provided.
    const transaction = await Transaction.create({
      user: req.user.id,
      type: 'deposit',
      amount,
      netAmount: amount,
      status: 'pending',
      txHash: null,
      description: `Deposit initiated for ${amount} ETH`
    });

    res.json({
      message: 'Deposit initiated. Submit the transaction hash once the transfer is sent.',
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
    const amount = req.amount;
    const { address } = req.body;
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

    // Create pending transaction
    const transaction = await Transaction.create({
      user: req.user.id,
      type: 'withdraw',
      amount,
      fee,
      netAmount,
      status: 'pending',
      walletAddress: address,
      description: `Withdrawal requested for ${amount} ETH to ${address}`
    });

    // Deduct from balance immediately to reserve funds
    user.balance -= amount;
    user.totalWithdrawn += amount;
    await user.save();

    res.json({
      message: 'Withdrawal request submitted. Awaiting admin approval.',
      transaction: {
        id: transaction._id,
        type: transaction.type,
        amount: transaction.amount,
        fee: transaction.fee,
        netAmount: transaction.netAmount,
        status: transaction.status,
        walletAddress: transaction.walletAddress,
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