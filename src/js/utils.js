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
