/**
 * Global Configuration
 * Centralized constants for the entire application
 */

const CONFIG = {
  // Mining Settings
  MINING: {
    INCREMENT_PER_SECOND: 0.0001,
    MIN_WITHDRAW: 30,
    UPDATE_INTERVAL: 60000, // 60 seconds
    MAX_CONCURRENT_FALLING_LOGOS: 5,
    FALLING_LOGO_INTERVAL: 5000, // 5 seconds base interval
    FALLING_LOGO_RANDOM_RANGE: 3000, // 3 seconds random addition
    FALLING_LOGO_SPAWN_CHANCE: 0.7, // 70% chance
  },

  // Mining Speed Simulation
  SPEED: {
    MIN: 5,
    MAX: 15,
  },

  // Deposit Settings
  DEPOSIT: {
    MIN: 0.5,
    MAX: 100,
    GAS_ESTIMATE: 0.01,
  },

  // Referral Settings
  REFERRAL: {
    REQUIRED_COUNT: 10,
    BONUS: 3,
  },

  // API Configuration
  API: {
    COINGECKO_URL: 'https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd',
    PRICE_UPDATE_INTERVAL: 60000, // 60 seconds
    TIMEOUT: 5000, // 5 seconds
  },

  // Blockchain
  BLOCKCHAIN: {
    // Fallback wallet (should be moved to backend in production)
    FALLBACK_WALLET: '0xd839918308157c912D51085A9eF87F5f3df82a77',
    NETWORK_ID: 1, // Ethereum mainnet
  },

  // Storage Keys
  STORAGE_KEYS: {
    ETH_BALANCE: 'ethBalance',
    ETH_USER: 'ethUser',
    ETH_EMAIL: 'ethEmail',
    AUTH_TOKEN: 'authToken',
    REFERRAL_LIST: 'ethReferrals',
    REFERRAL_BONUS_CLAIMED: 'ethReferralBonusClaimed',
  },

  // Validation Rules
  VALIDATION: {
    MIN_USERNAME_LENGTH: 3,
    MAX_USERNAME_LENGTH: 30,
    MIN_PASSWORD_LENGTH: 6,
    EMAIL_PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    ETH_ADDRESS_PATTERN: /^0x[a-fA-F0-9]{40}$/,
  },

  // UI Settings
  UI: {
    MODAL_TRANSITION_TIME: 300, // milliseconds
    TOAST_DISPLAY_TIME: 3000, // milliseconds
  },

  // Error Messages
  ERRORS: {
    NETWORK_ERROR: 'Network error. Please check your connection.',
    INVALID_EMAIL: 'Please enter a valid email address.',
    INVALID_USERNAME: 'Username must be 3-30 characters long.',
    INVALID_PASSWORD: 'Password must be at least 6 characters long.',
    PASSWORD_MISMATCH: 'Passwords do not match.',
    INVALID_ETH_ADDRESS: 'Invalid Ethereum address format.',
    INSUFFICIENT_BALANCE: 'Insufficient ETH balance.',
    MINIMUM_DEPOSIT: 'Minimum deposit is 0.5 ETH.',
    MAXIMUM_DEPOSIT: 'Maximum deposit is 100 ETH.',
    MINIMUM_WITHDRAW: 'Minimum withdrawal is 30 ETH.',
    METAMASK_NOT_INSTALLED: 'MetaMask is not installed. Please install it first.',
    TRANSACTION_FAILED: 'Transaction failed. Please try again.',
    REQUIRED_FIELD: 'This field is required.',
  },

  // Success Messages
  SUCCESS: {
    LOGIN_SUCCESS: 'Login successful! Redirecting...',
    DEPOSIT_SUCCESS: 'Deposit initiated successfully!',
    WITHDRAW_SUCCESS: 'Withdrawal processed successfully!',
    COPY_SUCCESS: 'Address copied to clipboard!',
  },

  // Session Settings
  SESSION: {
    TIMEOUT_DURATION: 30 * 60 * 1000, // 30 minutes in milliseconds
    WARNING_TIME: 5 * 60 * 1000, // 5 minutes before timeout
    CHECK_INTERVAL: 60 * 1000, // Check every minute
  },

  // Transaction Settings
  TRANSACTION: {
    MAX_HISTORY: 100, // Maximum transactions to keep
    CATEGORIES: ['mining', 'deposit', 'withdraw', 'referral'],
  },

  // Encryption Settings
  ENCRYPTION: {
    ENABLED: false, // Enable if crypto-js is available
    ALGORITHM: 'AES',
  },

  // Analytics Settings
  ANALYTICS: {
    TRACK_SESSION_TIME: true,
    TRACK_MINING_STATS: true,
    TRACK_USER_ACTIONS: true,
  },

  // Admin Settings
  ADMIN: {
    ADMIN_PASSWORD: 'admin@1134softdev', // Change in production!
  },
};

// Freeze config to prevent accidental modifications
Object.freeze(CONFIG);
