/**
 * Utility Functions
 * Validation, sanitization, and helper functions
 */

/**
 * Sanitize user input to prevent XSS attacks
 * @param {string} input - Raw user input
 * @returns {string} Sanitized input
 */
function sanitizeInput(input) {
  if (typeof input !== 'string') return '';
  const div = document.createElement('div');
  div.textContent = input;
  return div.innerHTML;
}

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} True if valid
 */
function isValidEmail(email) {
  if (!email || typeof email !== 'string') return false;
  return CONFIG.VALIDATION.EMAIL_PATTERN.test(email.trim());
}

/**
 * Validate username
 * @param {string} username - Username to validate
 * @returns {boolean} True if valid
 */
function isValidUsername(username) {
  if (!username || typeof username !== 'string') return false;
  const trimmed = username.trim();
  return trimmed.length >= CONFIG.VALIDATION.MIN_USERNAME_LENGTH &&
         trimmed.length <= CONFIG.VALIDATION.MAX_USERNAME_LENGTH;
}

/**
 * Validate password
 * @param {string} password - Password to validate
 * @returns {boolean} True if valid
 */
function isValidPassword(password) {
  if (!password || typeof password !== 'string') return false;
  return password.length >= CONFIG.VALIDATION.MIN_PASSWORD_LENGTH;
}

/**
 * Validate Ethereum address
 * @param {string} address - ETH address to validate
 * @returns {boolean} True if valid
 */
function isValidETHAddress(address) {
  if (!address || typeof address !== 'string') return false;
  return CONFIG.VALIDATION.ETH_ADDRESS_PATTERN.test(address);
}

/**
 * Validate ETH amount
 * @param {number} amount - Amount to validate
 * @param {number} min - Minimum allowed
 * @param {number} max - Maximum allowed
 * @returns {boolean} True if valid
 */
function isValidAmount(amount, min = 0, max = Infinity) {
  const num = parseFloat(amount);
  return !isNaN(num) && num >= min && num <= max;
}

/**
 * Format ETH value for display
 * @param {number} eth - ETH amount
 * @param {number} decimals - Decimal places
 * @returns {string} Formatted ETH string
 */
function formatETH(eth, decimals = 6) {
  if (typeof eth !== 'number') return '0.000000';
  return eth.toFixed(decimals);
}

/**
 * Format USD value for display
 * @param {number} usd - USD amount
 * @param {number} decimals - Decimal places
 * @returns {string} Formatted USD string
 */
function formatUSD(usd, decimals = 2) {
  if (typeof usd !== 'number') return '$0.00';
  return '$' + usd.toFixed(decimals);
}

/**
 * Show toast notification
 * @param {string} message - Message to display
 * @param {string} type - 'success', 'error', 'info', 'warning'
 * @param {number} duration - Display duration in ms
 */
function showToast(message, type = 'info', duration = CONFIG.UI.TOAST_DISPLAY_TIME) {
  // Create toast element
  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.textContent = sanitizeInput(message);
  toast.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    padding: 15px 20px;
    background-color: ${type === 'success' ? '#00ffcc' : type === 'error' ? '#ff4444' : '#0099ff'};
    color: ${type === 'success' ? '#000' : '#fff'};
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    z-index: 1000;
    font-weight: 600;
    animation: slideIn 0.3s ease;
  `;

  document.body.appendChild(toast);

  // Remove after duration
  setTimeout(() => {
    toast.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

/**
 * Debounce function
 * @param {Function} func - Function to debounce
 * @param {number} delay - Delay in ms
 * @returns {Function} Debounced function
 */
function debounce(func, delay = 300) {
  let timeoutId;
  return function(...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(this, args), delay);
  };
}

/**
 * Throttle function
 * @param {Function} func - Function to throttle
 * @param {number} limit - Time limit in ms
 * @returns {Function} Throttled function
 */
function throttle(func, limit = 1000) {
  let inThrottle;
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

/**
 * Copy text to clipboard
 * @param {string} text - Text to copy
 * @returns {Promise<boolean>} True if successful
 */
async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast('Copied to clipboard!', 'success');
    return true;
  } catch (error) {
    console.error('Failed to copy to clipboard:', error);
    showToast('Failed to copy', 'error');
    return false;
  }
}

/**
 * Check if user is authenticated
 * @returns {boolean} True if authenticated
 */
function isAuthenticated() {
  const token = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);
  return !!token;
}

/**
 * Get authentication token
 * @returns {string|null} Auth token or null
 */
function getAuthToken() {
  return localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);
}

/**
 * Save authentication token
 * @param {string} token - Token to save
 */
function setAuthToken(token) {
  localStorage.setItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN, token);
}

/**
 * Format date to readable format
 * @param {Date|number} date - Date or timestamp
 * @param {string} format - Format pattern
 * @returns {string} Formatted date
 */
function formatDate(date, format = 'MM/DD/YYYY HH:mm') {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');
  
  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds);
}

/**
 * Add transaction to history
 * @param {string} username - User's username
 * @param {object} transaction - Transaction details
 */
function addTransaction(username, transaction) {
  const history = JSON.parse(localStorage.getItem('tx_history_' + username)) || [];
  const tx = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    ...transaction
  };
  history.unshift(tx);
  
  // Keep only last 100 transactions
  if (history.length > CONFIG.TRANSACTION.MAX_HISTORY) {
    history.pop();
  }
  
  localStorage.setItem('tx_history_' + username, JSON.stringify(history));
  return tx;
}

/**
 * Get transaction history
 * @param {string} username - User's username
 * @returns {array} Array of transactions
 */
function getTransactionHistory(username) {
  return JSON.parse(localStorage.getItem('tx_history_' + username)) || [];
}

/**
 * Calculate mining statistics
 * @param {string} username - User's username
 * @returns {object} Mining stats
 */
function calculateMiningStats(username) {
  const history = getTransactionHistory(username);
  const miningTxs = history.filter(tx => tx.type === 'mining');
  const totalMined = miningTxs.reduce((sum, tx) => sum + (tx.amount || 0), 0);
  const avgPerTx = miningTxs.length > 0 ? totalMined / miningTxs.length : 0;
  
  return {
    totalMined,
    transactionCount: miningTxs.length,
    averagePerTransaction: avgPerTx,
    lastMiningTime: miningTxs.length > 0 ? miningTxs[0].timestamp : null
  };
}

/**
 * Encrypt sensitive data (basic implementation)
 * @param {string} data - Data to encrypt
 * @returns {string} Encrypted data
 */
function encryptData(data) {
  if (!CONFIG.ENCRYPTION.ENABLED) {
    return btoa(data); // Simple base64 encoding
  }
  // Use crypto-js if available for AES encryption
  if (typeof CryptoJS !== 'undefined') {
    return CryptoJS.AES.encrypt(data, 'secret_key').toString();
  }
  return btoa(data);
}

/**
 * Decrypt sensitive data
 * @param {string} data - Data to decrypt
 * @returns {string} Decrypted data
 */
function decryptData(data) {
  if (!CONFIG.ENCRYPTION.ENABLED) {
    return atob(data); // Simple base64 decoding
  }
  if (typeof CryptoJS !== 'undefined') {
    return CryptoJS.AES.decrypt(data, 'secret_key').toString(CryptoJS.enc.Utf8);
  }
  return atob(data);
}

/**
 * Create user profile
 * @param {string} username - Username
 * @param {object} profileData - Profile information
 */
function createUserProfile(username, profileData = {}) {
  const profile = {
    username,
    createdAt: new Date().toISOString(),
    lastLogin: new Date().toISOString(),
    avatar: profileData.avatar || null,
    theme: profileData.theme || 'dark',
    notifications: profileData.notifications !== false,
    ...profileData
  };
  
  localStorage.setItem('profile_' + username, JSON.stringify(profile));
  return profile;
}

/**
 * Get user profile
 * @param {string} username - Username
 * @returns {object} User profile
 */
function getUserProfile(username) {
  const profile = localStorage.getItem('profile_' + username);
  return profile ? JSON.parse(profile) : null;
}

/**
 * Update user profile
 * @param {string} username - Username
 * @param {object} updates - Fields to update
 */
function updateUserProfile(username, updates) {
  let profile = getUserProfile(username) || createUserProfile(username);
  profile = { ...profile, ...updates, lastLogin: new Date().toISOString() };
  localStorage.setItem('profile_' + username, JSON.stringify(profile));
  return profile;
}

/**
 * Sync balance across browser tabs
 * @param {string} username - Username
 * @param {number} balance - New balance
 */
function syncBalance(username, balance) {
  localStorage.setItem('eth_balance_' + username, balance.toString());
  // Dispatch custom event for cross-tab communication
  window.dispatchEvent(new CustomEvent('balanceUpdated', {
    detail: { username, balance }
  }));
}

/**
 * Generate invoice/receipt data
 * @param {string} username - Username
 * @param {object} transaction - Transaction details
 * @returns {object} Invoice data
 */
function generateInvoice(username, transaction) {
  return {
    invoiceId: 'INV-' + Date.now(),
    username,
    date: formatDate(new Date(), 'YYYY-MM-DD HH:mm:ss'),
    type: transaction.type,
    amount: transaction.amount,
    description: transaction.description || '',
    status: transaction.status || 'completed'
  };
}

/**
 * Validate form field
 * @param {string} fieldName - Field name
 * @param {string} value - Field value
 * @returns {object} Validation result
 */
function validateField(fieldName, value) {
  const errors = [];
  
  switch(fieldName) {
    case 'username':
      if (!value) errors.push('Username is required');
      if (value.length < CONFIG.VALIDATION.MIN_USERNAME_LENGTH) 
        errors.push(`Username must be at least ${CONFIG.VALIDATION.MIN_USERNAME_LENGTH} characters`);
      if (value.length > CONFIG.VALIDATION.MAX_USERNAME_LENGTH)
        errors.push(`Username cannot exceed ${CONFIG.VALIDATION.MAX_USERNAME_LENGTH} characters`);
      break;
      
    case 'password':
      if (!value) errors.push('Password is required');
      if (value.length < CONFIG.VALIDATION.MIN_PASSWORD_LENGTH)
        errors.push(`Password must be at least ${CONFIG.VALIDATION.MIN_PASSWORD_LENGTH} characters`);
      break;
      
    case 'email':
      if (!value) errors.push('Email is required');
      if (!CONFIG.VALIDATION.EMAIL_PATTERN.test(value))
        errors.push('Please enter a valid email');
      break;
      
    case 'ethAddress':
      if (!value) errors.push('Ethereum address is required');
      if (!CONFIG.VALIDATION.ETH_ADDRESS_PATTERN.test(value))
        errors.push('Please enter a valid Ethereum address');
      break;
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Export user data as JSON
 * @param {string} username - Username
 * @returns {string} JSON string of user data
 */
function exportUserData(username) {
  const data = {
    username,
    profile: getUserProfile(username),
    transactions: getTransactionHistory(username),
    balance: localStorage.getItem('eth_balance_' + username),
    exportDate: formatDate(new Date(), 'YYYY-MM-DD HH:mm:ss')
  };
  
  return JSON.stringify(data, null, 2);
}

/**
 * Download file to user's computer
 * @param {string} content - File content
 * @param {string} filename - Filename
 * @param {string} type - File type
 */
function downloadFile(content, filename, type = 'text/plain') {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Clear authentication data
 */
function clearAuthData() {
  localStorage.removeItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);
  localStorage.removeItem(CONFIG.STORAGE_KEYS.ETH_USER);
  localStorage.removeItem(CONFIG.STORAGE_KEYS.ETH_EMAIL);
}

/**
 * Rate limiting check
 * @param {string} key - Unique identifier
 * @param {number} maxAttempts - Max attempts allowed
 * @param {number} window - Time window in ms
 * @returns {boolean} True if within limits
 */
function checkRateLimit(key, maxAttempts = 3, window = 60000) {
  const key_prefix = `ratelimit_${key}`;
  const attempts = JSON.parse(localStorage.getItem(key_prefix) || '[]');
  const now = Date.now();
  
  // Filter out old attempts
  const recentAttempts = attempts.filter(timestamp => now - timestamp < window);
  
  if (recentAttempts.length >= maxAttempts) {
    return false; // Rate limited
  }
  
  // Add current attempt
  recentAttempts.push(now);
  localStorage.setItem(key_prefix, JSON.stringify(recentAttempts));
  return true; // Not rate limited
}

/**
 * Add CSS animation styles to page
 * This adds the slideIn/slideOut animations for toasts
 */
function addAnimationStyles() {
  if (document.getElementById('animation-styles')) return;
  
  const style = document.createElement('style');
  style.id = 'animation-styles';
  style.textContent = `
    @keyframes slideIn {
      from {
        transform: translateX(400px);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
    
    @keyframes slideOut {
      from {
        transform: translateX(0);
        opacity: 1;
      }
      to {
        transform: translateX(400px);
        opacity: 0;
      }
    }
  `;
  document.head.appendChild(style);
}

// Initialize animation styles when utils loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', addAnimationStyles);
} else {
  addAnimationStyles();
}
