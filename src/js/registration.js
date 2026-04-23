function signup() {
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();

    if (!username || !password) {
        alert('Please fill in all fields.');
        return;
    }

    if (password.length < 6) {
        alert('Password must be at least 6 characters long.');
        return;
    }

    // Check if username already exists
    const existingUser = localStorage.getItem(username);
    if (existingUser) {
        alert('Username already exists. Please choose a different one.');
        return;
    }

    // Store user credentials
    localStorage.setItem(username, JSON.stringify({ password }));

    // Set initial balance to 0
    localStorage.setItem('eth_balance_' + username, '0');

    // Set user as logged in
    localStorage.setItem('ethUser', username);

    alert('Sign up successful! Welcome to ETH Miner.');
    window.location.href = 'eth-dashboard.html';
}