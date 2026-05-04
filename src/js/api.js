/**
 * Centralized API Module
 * Handles all external API calls with error handling and caching
 */

const API_MODULE = (() => {
  // Cache for API responses
  let priceCache = {
    data: null,
    timestamp: 0,
  };

  /**
   * Fetch ETH price with caching and error handling
   * @returns {Promise<{price: number, timestamp: number}|null>}
   */
  async function fetchETHPrice() {
    const now = Date.now();
    
    // Return cached data if fresh (less than 1 minute old)
    if (priceCache.data && (now - priceCache.timestamp) < 60000) {
      return priceCache.data;
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), CONFIG.API.TIMEOUT);

      const response = await fetch(CONFIG.API.COINGECKO_URL, {
        signal: controller.signal,
        headers: {
          'Accept': 'application/json',
        }
      });

      clearTimeout(timeout);

      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      
      if (!data.ethereum || !data.ethereum.usd) {
        throw new Error('Invalid API response format');
      }

      const result = {
        price: data.ethereum.usd,
        timestamp: now,
      };

      // Cache the result
      priceCache = { data: result, timestamp: now };
      return result;
    } catch (error) {
      console.error('Failed to fetch ETH price:', error);
      
      if (error.name === 'AbortError') {
        showToast(CONFIG.ERRORS.NETWORK_ERROR, 'error');
      } else {
        showToast('Failed to fetch ETH price. Using cached value.', 'warning');
      }

      // Return cached data even if old, or null
      return priceCache.data;
    }
  }

  /**
   * Fetch user profile from backend (placeholder for future API)
   * @param {string} token - Auth token
   * @returns {Promise<Object|null>}
   */
  async function fetchUserProfile(token) {
    try {
      if (!token) {
        throw new Error('No authentication token provided');
      }

      const response = await fetch('/api/user/profile', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        }
      });

      if (!response.ok) {
        if (response.status === 401) {
          clearAuthData();
          window.location.href = 'login.html';
          return null;
        }
        throw new Error(`API Error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Failed to fetch user profile:', error);
      showToast('Failed to load user profile', 'error');
      return null;
    }
  }

  /**
   * Send login request to backend
   * @param {Object} credentials - {username, email, password}
   * @returns {Promise<{token: string, user: Object}|null>}
   */
  async function login(credentials) {
    try {
      // Validate inputs
      if (!isValidUsername(credentials.username)) {
        throw new Error(CONFIG.ERRORS.INVALID_USERNAME);
      }
      if (!isValidPassword(credentials.password)) {
        throw new Error(CONFIG.ERRORS.INVALID_PASSWORD);
      }

      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: sanitizeInput(credentials.username),
          password: credentials.password,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Login failed');
      }

      return await response.json();
    } catch (error) {
      console.error('Login error:', error);
      showToast(error.message || CONFIG.ERRORS.NETWORK_ERROR, 'error');
      return null;
    }
  }

  /**
   * Send registration request to backend
   * @param {Object} userData - {username, email, password}
   * @returns {Promise<{token: string, user: Object}|null>}
   */
  async function register(userData) {
    try {
      // Validate inputs
      if (!isValidUsername(userData.username)) {
        throw new Error(CONFIG.ERRORS.INVALID_USERNAME);
      }
      if (!isValidEmail(userData.email)) {
        throw new Error(CONFIG.ERRORS.INVALID_EMAIL);
      }
      if (!isValidPassword(userData.password)) {
        throw new Error(CONFIG.ERRORS.INVALID_PASSWORD);
      }

      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: sanitizeInput(userData.username),
          email: sanitizeInput(userData.email),
          password: userData.password,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Registration failed');
      }

      return await response.json();
    } catch (error) {
      console.error('Registration error:', error);
      showToast(error.message || CONFIG.ERRORS.NETWORK_ERROR, 'error');
      return null;
    }
  }

  /**
   * Process deposit transaction
   * @param {Object} depositData - {address, amount, hash}
   * @param {string} token - Auth token
   * @returns {Promise<Object|null>}
   */
  async function processDeposit(depositData, token) {
    try {
      if (!isValidETHAddress(depositData.address)) {
        throw new Error(CONFIG.ERRORS.INVALID_ETH_ADDRESS);
      }
      if (!isValidAmount(depositData.amount, CONFIG.DEPOSIT.MIN, CONFIG.DEPOSIT.MAX)) {
        throw new Error(`Invalid amount. Must be between ${CONFIG.DEPOSIT.MIN} and ${CONFIG.DEPOSIT.MAX} ETH`);
      }

      const response = await fetch('/api/deposit/process', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          address: sanitizeInput(depositData.address),
          amount: parseFloat(depositData.amount),
          transactionHash: sanitizeInput(depositData.hash || ''),
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Deposit processing failed');
      }

      return await response.json();
    } catch (error) {
      console.error('Deposit error:', error);
      showToast(error.message || CONFIG.ERRORS.NETWORK_ERROR, 'error');
      return null;
    }
  }

  /**
   * Request withdrawal
   * @param {Object} withdrawData - {address, amount}
   * @param {string} token - Auth token
   * @returns {Promise<Object|null>}
   */
  async function requestWithdrawal(withdrawData, token) {
    try {
      if (!isValidETHAddress(withdrawData.address)) {
        throw new Error(CONFIG.ERRORS.INVALID_ETH_ADDRESS);
      }
      if (!isValidAmount(withdrawData.amount, CONFIG.MINING.MIN_WITHDRAW)) {
        throw new Error(CONFIG.ERRORS.MINIMUM_WITHDRAW);
      }

      const response = await fetch('/api/withdraw/request', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          address: sanitizeInput(withdrawData.address),
          amount: parseFloat(withdrawData.amount),
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Withdrawal request failed');
      }

      return await response.json();
    } catch (error) {
      console.error('Withdrawal error:', error);
      showToast(error.message || CONFIG.ERRORS.NETWORK_ERROR, 'error');
      return null;
    }
  }

  async function updateUserProfile(updates, token) {
    try {
      if (!token) {
        throw new Error('No authentication token provided');
      }

      const response = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update profile');
      }

      return await response.json();
    } catch (error) {
      console.error('Update profile error:', error);
      showToast(error.message || CONFIG.ERRORS.NETWORK_ERROR, 'error');
      return null;
    }
  }

  async function verifyEmail(token) {
    try {
      if (!token) {
        throw new Error('No authentication token provided');
      }

      const response = await fetch('/api/auth/verify-email', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Email verification failed');
      }

      return await response.json();
    } catch (error) {
      console.error('Verify email error:', error);
      showToast(error.message || CONFIG.ERRORS.NETWORK_ERROR, 'error');
      return null;
    }
  }

  // Public API
  return {
    fetchETHPrice,
    fetchUserProfile,
    login,
    register,
    processDeposit,
    requestWithdrawal,
    updateUserProfile,
    verifyEmail,
  };
})();
