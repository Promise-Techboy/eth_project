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
        updateETHPrice();
      }
    }

    function openWithdrawPopup() {
      document.getElementById('withdrawPopup').style.display = 'flex';
    }

    function closeWithdrawPopup() {
      document.getElementById('withdrawPopup').style.display = 'none';
    }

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