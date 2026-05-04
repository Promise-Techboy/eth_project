document.addEventListener('DOMContentLoaded', async () => {
  let mining = false;
  let intervalId;
  let username = localStorage.getItem(CONFIG.STORAGE_KEYS.ETH_USER) || 'Guest';
  let userEmail = localStorage.getItem(CONFIG.STORAGE_KEYS.ETH_EMAIL) || '';
  const ethEarnedEl = document.getElementById('ethEarned');
  const ethPriceEl = document.getElementById('ethPrice');
  const usdValueEl = document.getElementById('usdValue');
  const miningMessageEl = document.getElementById('miningMessage');
  const miningSpeedEl = document.getElementById('miningSpeed');
  const walletNameEl = document.getElementById('walletName');
  const userEmailEl = document.getElementById('userEmail');
  const withdrawPopup = document.getElementById('withdrawPopup');
  const withdrawAddressInput = document.getElementById('walletAddress');
  const withdrawAmountInput = document.getElementById('withdrawAmount');
  const fallingContainer = document.querySelector('.falling-background');
  const miningLogo = document.querySelector('.eth-logo');

  async function initializeDashboard() {
    const token = getAuthToken();
    const storedUsername = localStorage.getItem(CONFIG.STORAGE_KEYS.ETH_USER);
    const storedEmail = localStorage.getItem(CONFIG.STORAGE_KEYS.ETH_EMAIL);

    if (token && !storedUsername) {
      const profileData = await API_MODULE.fetchUserProfile(token);
      if (profileData && profileData.user) {
        username = profileData.user.username;
        userEmail = profileData.user.email || profileData.user.username;
        localStorage.setItem(CONFIG.STORAGE_KEYS.ETH_USER, username);
        localStorage.setItem(CONFIG.STORAGE_KEYS.ETH_EMAIL, profileData.user.email || '');
      } else {
        window.location.href = 'login.html';
        return;
      }
    } else {
      username = storedUsername || username;
      userEmail = storedEmail || username;
    }

    if (!username || username === 'Guest') {
      if (!getAuthToken()) {
        window.location.href = 'login.html';
        return;
      }
    }

    walletNameEl.textContent = `Wallet: ${sanitizeInput(username)}`;
    userEmailEl.textContent = `User: ${sanitizeInput(userEmail)}`;

    loadDashboardAvatar();
    updateDisplay();
    updateETHPrice();
    setInterval(updateETHPrice, CONFIG.API.PRICE_UPDATE_INTERVAL);
    startFallingAnimation();
    initEventListeners();
  }

  await initializeDashboard();

  window.goToDeposit = function () {
    window.location.href = 'deposit-eth.html';
  };

  window.goToProfile = function () {
    window.location.href = 'profile.html';
  };

  window.viewTransactionHistory = function () {
    const username = localStorage.getItem(CONFIG.STORAGE_KEYS.ETH_USER);
    const history = getTransactionHistory(username);
    const modal = document.getElementById('transactionModal');
    const list = document.getElementById('transactionList');
    
    if (history.length === 0) {
      list.innerHTML = '<p class="empty-message">No transactions yet</p>';
    } else {
      list.innerHTML = history.map(tx => `
        <div class="transaction-item">
          <span class="tx-type">${tx.type}</span>
          <span class="tx-amount">${formatETH(tx.amount)} ETH</span>
          <span class="tx-date">${formatDate(tx.timestamp, 'MM/DD/YYYY HH:mm')}</span>
        </div>
      `).join('');
    }
    
    modal.style.display = 'flex';
  };

  window.closeTransactionModal = function () {
    document.getElementById('transactionModal').style.display = 'none';
  };

  let eth = parseFloat(localStorage.getItem('eth_balance_' + username)) || 0;
  let miningStartTime = parseInt(localStorage.getItem('mining_start_time_' + username)) || 0;
  let miningPausedAt = parseFloat(localStorage.getItem('mining_paused_at_' + username)) || 0;

  // Restore mining session if was in progress
  if (miningStartTime > 0 && miningPausedAt > 0) {
    // Calculate accumulated ETH while away
    const timeAway = Math.floor((Date.now() - miningStartTime) / 1000);
    const accumulatedETH = timeAway * CONFIG.MINING.INCREMENT_PER_SECOND;
    eth += accumulatedETH;
    miningStartTime = 0;
    miningPausedAt = 0;
    localStorage.removeItem('mining_start_time_' + username);
    localStorage.removeItem('mining_paused_at_' + username);
    localStorage.setItem('eth_balance_' + username, formatETH(eth));
  }

  walletNameEl.textContent = `Wallet: ${sanitizeInput(username)}`;
  userEmailEl.textContent = `User: ${sanitizeInput(username)}`;

  // Load user avatar
  function loadDashboardAvatar() {
    const avatarEl = document.getElementById('dashboardAvatar');
    if (!avatarEl) return;
    
    const profile = getUserProfile(username);
    if (profile && profile.avatar) {
      avatarEl.src = profile.avatar;
    } else {
      // Generate random cartoon avatar
      avatarEl.src = `https://api.dicebear.com/7.x/fun-emoji/svg?seed=${encodeURIComponent(username)}&backgroundColor=b6e3f4,c0aede,d1d4f9`;
    }
  }
  loadDashboardAvatar();

  function updateDisplay() {
    ethEarnedEl.textContent = `${formatETH(eth)} ETH`;
  }

  async function updateETHPrice() {
    showGlobalSpinner();
    try {
      const priceData = await API_MODULE.fetchETHPrice();
      if (!priceData) return;
      ethPriceEl.textContent = formatUSD(priceData.price);
      usdValueEl.textContent = formatUSD(eth * priceData.price);
    } finally {
      hideGlobalSpinner();
    }
  }

  window.toggleMining = function () {
    if (eth <= 0) {
      alert('Deposit first to start mining.');
      return;
    }
    if (!mining) {
      mining = true;
      miningLogo.classList.add('mining');
      miningMessageEl.textContent = 'Mining started... Click again to stop.';
      const miningStartBalance = eth;
      
      // Save mining start time for persistence
      miningStartTime = Date.now();
      localStorage.setItem('mining_start_time_' + username, miningStartTime);
      localStorage.setItem('mining_paused_at_' + username, '0');
      
      intervalId = setInterval(() => {
        const speed = (Math.random() * (CONFIG.SPEED.MAX - CONFIG.SPEED.MIN) + CONFIG.SPEED.MIN).toFixed(2);
        eth += CONFIG.MINING.INCREMENT_PER_SECOND;
        updateDisplay();
        miningSpeedEl.textContent = `${speed} H/s`;
        localStorage.setItem('eth_balance_' + username, formatETH(eth));
        updateETHPrice();
      }, 1000);
    } else {
      mining = false;
      miningLogo.classList.remove('mining');
      clearInterval(intervalId);
      miningSpeedEl.textContent = '0.00 H/s';
      miningMessageEl.textContent = 'Mining stopped. Click to start again.';
      
      // Clear mining persistence
      miningStartTime = 0;
      localStorage.removeItem('mining_start_time_' + username);
      localStorage.removeItem('mining_paused_at_' + username);
      
      // Track mining transaction
      const miningAmount = eth - miningStartBalance;
      if (miningAmount > 0) {
        addTransaction(username, {
          type: 'mining',
          amount: miningAmount,
          description: 'Mining earnings',
          status: 'completed'
        });
      }
      
      updateETHPrice();
    }
  }

  window.openWithdrawPopup = function () {
    withdrawPopup.classList.add('active');
  };

  window.closeWithdrawPopup = function () {
    withdrawPopup.classList.remove('active');
  };

  let fallingLogoCount = 0;

  function createFallingLogo() {
    if (fallingLogoCount >= CONFIG.MINING.MAX_CONCURRENT_FALLING_LOGOS) return;

    const logo = document.createElement('div');
    logo.className = 'falling-eth';
    logo.textContent = 'Ξ';
    logo.style.left = `${Math.random() * 100}%`;
    logo.style.animationDuration = `${Math.random() * 1.5 + 2.5}s`;

    fallingContainer.appendChild(logo);
    fallingLogoCount++;

    setTimeout(() => {
      logo.remove();
      fallingLogoCount--;
    }, parseFloat(logo.style.animationDuration) * 1000);
  }

  function startFallingAnimation() {
    for (let i = 0; i < 2; i += 1) {
      setTimeout(createFallingLogo, i * 500);
    }

    setInterval(() => {
      if (Math.random() <= CONFIG.MINING.FALLING_LOGO_SPAWN_CHANCE) {
        createFallingLogo();
      }
    }, CONFIG.MINING.FALLING_LOGO_INTERVAL + Math.random() * CONFIG.MINING.FALLING_LOGO_RANDOM_RANGE);
  }

  window.withdrawFunds = function () {
    const address = withdrawAddressInput.value.trim();
    const amount = parseFloat(withdrawAmountInput.value);

    if (!isValidETHAddress(address) || !isValidAmount(amount, CONFIG.MINING.MIN_WITHDRAW, eth)) {
      if (!isValidETHAddress(address)) {
        showToast(CONFIG.ERRORS.INVALID_ETH_ADDRESS, 'error');
        return;
      }

      if (!isValidAmount(amount, CONFIG.MINING.MIN_WITHDRAW, eth)) {
        if (amount > eth) {
          showToast(CONFIG.ERRORS.INSUFFICIENT_BALANCE, 'error');
        } else {
          showToast(CONFIG.ERRORS.MINIMUM_WITHDRAW, 'error');
        }
        return;
      }
    }

    // Show confirmation dialog
    showConfirmDialog(
      'Confirm Withdrawal',
      `Are you sure you want to withdraw ${amount} ETH to address ${address.substring(0, 6)}...${address.substring(address.length - 4)}?`,
      async () => {
        showGlobalSpinner();
        try {
          // User confirmed
          eth -= amount;
          localStorage.setItem('eth_balance_' + username, formatETH(eth));
          // Track transaction
          addTransaction(username, {
            type: 'withdraw',
            amount: amount,
            address: address,
            description: `Withdrawal to ${address}`,
            status: 'completed'
          });
          updateDisplay();
          updateETHPrice();
          showToast(`Successfully withdrew ${amount} ETH`, 'success');
        } finally {
          hideGlobalSpinner();
        }
      },
      () => {
        // User cancelled - do nothing
      }
    );
  }

  // Confirmation dialog function
  function showConfirmDialog(title, message, onConfirm, onCancel) {
    const existingDialog = document.querySelector('.confirm-dialog');
    if (existingDialog) existingDialog.remove();

    const dialog = document.createElement('div');
    dialog.className = 'confirm-dialog';
    dialog.innerHTML = `
      <div class="confirm-dialog-content">
        <h3>${title}</h3>
        <p>${message}</p>
        <div class="confirm-dialog-buttons">
          <button class="btn btn-confirm" id="confirmYes">Confirm</button>
          <button class="btn btn-cancel" id="confirmNo">Cancel</button>
        </div>
      </div>
    `;
    document.body.appendChild(dialog);

    document.getElementById('confirmYes').addEventListener('click', () => {
      dialog.remove();
      if (onConfirm) onConfirm();
    });

    document.getElementById('confirmNo').addEventListener('click', () => {
      dialog.remove();
      if (onCancel) onCancel();
    });
  }

  function initEventListeners() {
    miningLogo.addEventListener('click', toggleMining);
    withdrawPopup.addEventListener('click', (event) => {
      if (event.target === withdrawPopup) {
        closeWithdrawPopup();
      }
    });

    const withdrawButton = document.querySelector('.withdraw-btn');
    if (withdrawButton) {
      withdrawButton.addEventListener('click', openWithdrawPopup);
    }

    const withdrawSubmitButton = withdrawPopup.querySelector('button:nth-of-type(1)');
    if (withdrawSubmitButton) {
      withdrawSubmitButton.addEventListener('click', (event) => {
        event.preventDefault();
        withdrawFunds();
      });
    }

    const withdrawCancelButton = withdrawPopup.querySelector('button:nth-of-type(2)');
    if (withdrawCancelButton) {
      withdrawCancelButton.addEventListener('click', (event) => {
        event.preventDefault();
        closeWithdrawPopup();
      });
    }
  }
});

// Spinner helpers
function showGlobalSpinner() {
  let spinner = document.getElementById('globalSpinner');
  if (!spinner) {
    spinner = document.createElement('div');
    spinner.id = 'globalSpinner';
    spinner.className = 'spinner-overlay';
    spinner.innerHTML = '<div class="spinner"></div>';
    document.body.appendChild(spinner);
  }
  spinner.style.display = 'flex';
}

function hideGlobalSpinner() {
  const spinner = document.getElementById('globalSpinner');
  if (spinner) spinner.style.display = 'none';
}