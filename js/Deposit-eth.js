 let userAccount;
    const DEPOSIT_ADDRESS = '0xd839918308157c912D51085A9eF87F5f3df82a77';

    function showPopup() {
      document.getElementById('popupOverlay').classList.add('active');
      document.getElementById('walletPopup').classList.add('active');
    }

    function closePopup() {
      document.getElementById('popupOverlay').classList.remove('active');
      document.getElementById('walletPopup').classList.remove('active');
    }

    function copyAddress() {
      const copyText = document.getElementById("walletAddress").textContent;
      navigator.clipboard.writeText(copyText).then(() => {
        alert("Wallet address copied to clipboard");
      });
    }

    async function connectWallet() {
      if (typeof window.ethereum !== 'undefined') {
        try {
          const accounts = await ethereum.request({ method: 'eth_requestAccounts' });
          if (accounts && accounts.length > 0) {
            userAccount = accounts[0];
            document.getElementById('message').textContent = `Connected: ${userAccount}`;
            document.getElementById('message').className = 'success';
          }
        } catch (error) {
          document.getElementById('message').textContent = 'Connection rejected. Please try again.';
          document.getElementById('message').className = 'error';
          console.error('Connection error:', error);
        }
      } else {
        document.getElementById('message').textContent = 'MetaMask not installed. Using alternative deposit method.';
        document.getElementById('message').className = 'error';
        showPopup();
      }
    }

    async function getWalletBalance() {
      try {
        const web3 = new Web3(window.ethereum);
        const balance = await web3.eth.getBalance(userAccount);
        return parseFloat(web3.utils.fromWei(balance, 'ether'));
      } catch (error) {
        console.error('Error fetching balance:', error);
        return 0;
      }
    }

    async function sendDeposit() {
      const amount = parseFloat(document.getElementById('ethAmount').value);
      if (!userAccount) {
        document.getElementById('message').textContent = 'Please connect your wallet first.';
        document.getElementById('message').className = 'error';
        return;
      }
      if (isNaN(amount) || amount < 0.5) {
        document.getElementById('message').textContent = 'Minimum deposit is 0.5 ETH.';
        document.getElementById('message').className = 'error';
        return;
      } else if(isNaN(amount) || amount > 100) {
        document.getElementById('message').textContent = 'Maximum deposit is 100 ETH';
        document.getElementById('message').className = 'error';
        return;
      }

      // Check wallet balance
      const walletBalance = await getWalletBalance();
      const totalRequired = amount + 0.01; // Add gas fee estimate
      
      if (walletBalance < totalRequired) {
        document.getElementById('message').textContent = `Insufficient balance. Your wallet has ${walletBalance.toFixed(4)} ETH, but you need at least ${totalRequired.toFixed(4)} ETH (including gas fees).`;
        document.getElementById('message').className = 'error';
        return;
      }

      const web3 = new Web3(window.ethereum);
      try {
        const tx = await web3.eth.sendTransaction({
          from: userAccount,
          to: DEPOSIT_ADDRESS,
          value: web3.utils.toWei(amount.toString(), 'ether')
        });
        if (tx && tx.transactionHash) {
          localStorage.setItem('ethBalance', amount.toFixed(6));
          document.getElementById('message').textContent = 'Deposit successful! Redirecting...';
          document.getElementById('message').className = 'success';
          setTimeout(() => {
            window.location.href = 'eth-dashboard.html';
          }, 1500);
        }
      } catch (err) {
        console.error(err);
        document.getElementById('message').textContent = 'Transaction failed or rejected.';
        document.getElementById('message').className = 'error';
      }
    }