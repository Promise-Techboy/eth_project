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
          userAccount = accounts[0];
          document.getElementById('message').textContent = `Connected: ${userAccount}`;
          document.getElementById('message').className = 'success';
        } catch (error) {
          document.getElementById('message').textContent = 'Connection rejected.';
        }
      } else {
        showPopup();
      }
    }

    async function sendDeposit() {
      const amount = parseFloat(document.getElementById('ethAmount').value);
      if (!userAccount) {
        document.getElementById('message').textContent = 'Please connect your wallet first.';
        return;
      }
      if (isNaN(amount) || amount < 0.5) {
        document.getElementById('message').textContent = 'Minimum deposit is 0.5 ETH.';
        return;
      } else if(isNaN(amount) || amount> 100) {
        document.getElementById('message').textContent = 'Maximium deposit is 100 ETH';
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
          window.location.href = 'eth-dashboard.html';
        }
      } catch (err) {
        console.error(err);
        document.getElementById('message').textContent = 'Transaction failed or rejected.';
      }
    }