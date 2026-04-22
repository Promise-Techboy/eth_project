let mining = false;
    let intervalId;
    let eth = parseFloat(localStorage.getItem('ethBalance')) || 2.0;
    document.getElementById('ethEarned').textContent = eth.toFixed(6) + " ETH";

    const username = localStorage.getItem('ethUser') || 'Guest';
    const userEmail = localStorage.getItem('ethEmail') || '';
    document.getElementById('walletName').textContent = "Wallet: " + username;
    if (userEmail) {
      document.getElementById('userEmail').textContent = userEmail;
    }

    async function updateETHPrice() {
      try {
        const res = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd');
        const data = await res.json();
        const ethPrice = data.ethereum.usd;
        const usdValue = (eth * ethPrice).toFixed(2);
        document.getElementById('ethPrice').textContent = `$${ethPrice}`;
        document.getElementById('usdValue').textContent = `$${usdValue}`;
      } catch (error) {
        console.error('Failed to fetch ETH price:', error);
      }
    }

    function toggleMining() {
      if (!mining) {
        mining = true;
        document.getElementById('miningMessage').textContent = 'Mining started... Click again to stop.';
        document.querySelector('.eth-logo').classList.add('mining');
        intervalId = setInterval(() => {
          const speed = (Math.random() * 10 + 5).toFixed(2);
          eth += 0.0001;
          document.getElementById('ethEarned').textContent = eth.toFixed(6) + " ETH";
          document.getElementById('miningSpeed').textContent = speed + " H/s";
          localStorage.setItem('ethBalance', eth.toFixed(6));
          updateETHPrice();
        }, 1000);
      } else {
        mining = false;
        clearInterval(intervalId);
        document.getElementById('miningSpeed').textContent = "0.00 H/s";
        document.getElementById('miningMessage').textContent = 'Mining stopped. Click to start again.';
        document.querySelector('.eth-logo').classList.remove('mining');
        updateETHPrice();
      }
    }

    function openWithdrawPopup() {
      document.getElementById('withdrawPopup').classList.add('active');
    }

    function closeWithdrawPopup() {
      document.getElementById('withdrawPopup').classList.remove('active');
    }

    // Falling ETH Logo Animation
    let fallingLogoCount = 0;
    const maxConcurrentLogos = 5;
    const fallingContainer = document.querySelector('.falling-background');

    function createFallingLogo() {
      if (fallingLogoCount >= maxConcurrentLogos) return;

      const logo = document.createElement('div');
      logo.className = 'falling-eth';
      logo.textContent = 'Ξ'; // ETH symbol
      
      const randomLeft = Math.random() * 100;
      const randomDuration = Math.random() * 1.5 + 2.5; // 2.5-4 seconds
      
      logo.style.left = randomLeft + '%';
      logo.style.animationDuration = randomDuration + 's';
      
      fallingContainer.appendChild(logo);
      fallingLogoCount++;
      
      // Remove logo after animation completes
      setTimeout(() => {
        logo.remove();
        fallingLogoCount--;
      }, randomDuration * 1000);
    }

    function startFallingAnimation() {
      // Create initial falling logos
      for (let i = 0; i < 2; i++) {
        setTimeout(() => {
          createFallingLogo();
        }, i * 500);
      }

      // Generate new falling logos at random intervals (5-8 seconds)
      setInterval(() => {
        if (Math.random() > 0.3) { // 70% chance to create a logo
          createFallingLogo();
        }
      }, 5000 + Math.random() * 3000);
    }

    // Start falling animation when page loads
    startFallingAnimation();

    // Close popup when clicking outside the modal content
    document.getElementById('withdrawPopup').addEventListener('click', (e) => {
      if (e.target === document.getElementById('withdrawPopup')) {
        closeWithdrawPopup();
      }
    });

    function withdrawFunds() {
      const address = document.getElementById('walletAddress').value.trim();
      const amount = parseFloat(document.getElementById('withdrawAmount').value);
      if (!address || isNaN(amount) || amount <= 0) {
        alert('Please enter a valid wallet address and amount.');
        return;
      }
      if(amount < 30) {
        alert('Minimum withdrawal amount is 30 ETH.');
        return;
      }
      if (amount > eth) {
        alert('Insufficient ETH balance.');
        return;
      }
      eth -= amount;
      localStorage.setItem('ethBalance', eth.toFixed(6));
      document.getElementById('ethEarned').textContent = eth.toFixed(6) + " ETH";
      closeWithdrawPopup();
      alert(`Successfully withdrawn ${amount.toFixed(6)} ETH to ${address}`);
      updateETHPrice();
    }

    updateETHPrice();
    setInterval(updateETHPrice, 60000);