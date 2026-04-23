document.addEventListener('DOMContentLoaded', () => {
  let mining = false;
  let intervalId;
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
  const username = localStorage.getItem(CONFIG.STORAGE_KEYS.ETH_USER) || 'Guest';
  const userEmail = localStorage.getItem(CONFIG.STORAGE_KEYS.ETH_EMAIL) || '';
  window.goToDeposit = function () {
    window.location.href = 'deposit-eth.html';
  };

  let eth = parseFloat(localStorage.getItem('eth_balance_' + username)) || 0;

  walletNameEl.textContent = `Wallet: ${sanitizeInput(username)}`;
  userEmailEl.textContent = `User: ${sanitizeInput(username)}`;

  function updateDisplay() {
    ethEarnedEl.textContent = `${formatETH(eth)} ETH`;
  }

  async function updateETHPrice() {
    const priceData = await API_MODULE.fetchETHPrice();
    if (!priceData) return;

    ethPriceEl.textContent = formatUSD(priceData.price);
    usdValueEl.textContent = formatUSD(eth * priceData.price);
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

    eth -= amount;
    localStorage.setItem(CONFIG.STORAGE_KEYS.ETH_BALANCE, formatETH(eth));
    updateDisplay();
    closeWithdrawPopup();
    showToast(`Successfully withdrew ${formatETH(amount)} ETH to ${sanitizeInput(address)}`, 'success');
    updateETHPrice();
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

  updateDisplay();
  updateETHPrice();
  setInterval(updateETHPrice, CONFIG.API.PRICE_UPDATE_INTERVAL);
  startFallingAnimation();
  initEventListeners();
});