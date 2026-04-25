/**
 * Validation Middleware
 * Input validation for API requests
 */

const validator = require('validator');

// Validate registration input
const validateRegistration = (req, res, next) => {
  const { username, email, password } = req.body;
  const errors = [];

  // Username validation
  if (!username) {
    errors.push('Username is required');
  } else if (username.length < 3 || username.length > 30) {
    errors.push('Username must be between 3 and 30 characters');
  } else if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    errors.push('Username can only contain letters, numbers, and underscores');
  }

  // Email validation
  if (!email) {
    errors.push('Email is required');
  } else if (!validator.isEmail(email)) {
    errors.push('Invalid email format');
  }

  // Password validation
  if (!password) {
    errors.push('Password is required');
  } else if (password.length < 6) {
    errors.push('Password must be at least 6 characters');
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join(', ') });
  }

  next();
};

// Validate login input
const validateLogin = (req, res, next) => {
  const { username, password } = req.body;
  const errors = [];

  if (!username) {
    errors.push('Username is required');
  }

  if (!password) {
    errors.push('Password is required');
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join(', ') });
  }

  next();
};

// Validate ETH address
const validateETHAddress = (req, res, next) => {
  const { address } = req.body;
  
  if (!address) {
    return res.status(400).json({ error: 'Address is required' });
  }

  if (!/^0x[a-fA-F0-9]{40}$/.test(address)) {
    return res.status(400).json({ error: 'Invalid Ethereum address' });
  }

  next();
};

// Validate amount
const validateAmount = (req, res, next) => {
  const { amount } = req.body;
  const errors = [];

  if (amount === undefined || amount === null) {
    errors.push('Amount is required');
  } else {
    const numAmount = parseFloat(amount);
    
    if (isNaN(numAmount)) {
      errors.push('Amount must be a number');
    } else if (numAmount <= 0) {
      errors.push('Amount must be greater than 0');
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join(', ') });
  }

  // Attach parsed amount to request
  req.amount = parseFloat(amount);
  next();
};

// Validate profile update
const validateProfileUpdate = (req, res, next) => {
  const { theme, notifications, avatar } = req.body;
  const errors = [];

  if (theme && !['dark', 'light'].includes(theme)) {
    errors.push('Theme must be either dark or light');
  }

  if (notifications !== undefined && typeof notifications !== 'boolean') {
    errors.push('Notifications must be a boolean');
  }

  if (avatar && typeof avatar !== 'string') {
    errors.push('Avatar must be a string');
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join(', ') });
  }

  next();
};

module.exports = {
  validateRegistration,
  validateLogin,
  validateETHAddress,
  validateAmount,
  validateProfileUpdate
};