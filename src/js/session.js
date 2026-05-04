/**
 * Session Management Module
 * Handles session timeout, logout, and session validation
 */

let sessionTimeout;
let warningTimeout;
let lastActivityTime = Date.now();

/**
 * Initialize session management
 */
function initializeSession() {
  resetSessionTimeout();
  attachActivityListeners();
  checkSessionStatus();
}

/**
 * Reset session timeout on user activity
 */
function resetSessionTimeout() {
  lastActivityTime = Date.now();
  
  clearTimeout(sessionTimeout);
  clearTimeout(warningTimeout);
  
  // Show warning before timeout
  warningTimeout = setTimeout(() => {
    showSessionWarning();
  }, CONFIG.SESSION.TIMEOUT_DURATION - CONFIG.SESSION.WARNING_TIME);
  
  // Auto logout on timeout
  sessionTimeout = setTimeout(() => {
    performLogout('Session expired. Please login again.');
  }, CONFIG.SESSION.TIMEOUT_DURATION);
}

/**
 * Attach activity listeners
 */
function attachActivityListeners() {
  const events = ['mousedown', 'keydown', 'scroll', 'touchstart', 'click'];
  
  events.forEach(event => {
    document.addEventListener(event, () => {
      resetSessionTimeout();
    }, true);
  });
}

/**
 * Show session warning modal
 */
function showSessionWarning() {
  const modal = document.createElement('div');
  modal.id = 'sessionWarning';
  modal.className = 'modal-overlay active';
  modal.innerHTML = `
    <div class="modal-content warning-modal">
      <h2>Session Expiring Soon</h2>
      <p>Your session will expire in 5 minutes due to inactivity.</p>
      <div class="modal-buttons">
        <button onclick="resetSessionTimeout(); closeSessionWarning();" class="btn-primary">Stay Logged In</button>
        <button onclick="performLogout()" class="btn-secondary">Logout</button>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  showToast('Your session is about to expire', 'warning', 5000);
}

/**
 * Close session warning
 */
function closeSessionWarning() {
  const warning = document.getElementById('sessionWarning');
  if (warning) warning.remove();
}

/**
 * Perform logout
 */
function performLogout(message = 'Logged out successfully') {
  clearTimeout(sessionTimeout);
  clearTimeout(warningTimeout);
  
  const username = localStorage.getItem(CONFIG.STORAGE_KEYS.ETH_USER);
  
  // Update user profile
  if (username) {
    updateUserProfile(username, { lastLogin: new Date().toISOString() });
  }
  
  // Clear session data
  localStorage.removeItem(CONFIG.STORAGE_KEYS.ETH_USER);
  localStorage.removeItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);
  
  // Show notification and redirect
  showToast(message, 'info');
  setTimeout(() => {
    window.location.href = '../pages/login.html';
  }, 1500);
}

/**
 * Check session status
 */
function checkSessionStatus() {
  const username = localStorage.getItem(CONFIG.STORAGE_KEYS.ETH_USER);
  const token = getAuthToken();

  if (!username && !token) {
    // Redirect to login if not authenticated
    if (!window.location.href.includes('registration.html') && 
        !window.location.href.includes('login.html') && 
        !window.location.href.includes('index.html')) {
      window.location.href = '../pages/login.html';
    }
  }
}

/**
 * Validate session
 */
function validateSession() {
  const username = localStorage.getItem(CONFIG.STORAGE_KEYS.ETH_USER);
  return !!username;
}

/**
 * Get current session info
 */
function getSessionInfo() {
  return {
    username: localStorage.getItem(CONFIG.STORAGE_KEYS.ETH_USER),
    lastActivity: lastActivityTime,
    isActive: validateSession(),
    timeElapsed: Date.now() - lastActivityTime
  };
}

/**
 * Extend session
 */
function extendSession() {
  resetSessionTimeout();
  showToast('Session extended', 'success');
}

// Initialize on DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeSession);
} else {
  initializeSession();
}
