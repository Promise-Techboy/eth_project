function validateRegistrationField(fieldName) {
    const value = document.getElementById(fieldName).value;
    const validation = validateField(fieldName, value);
    const errorDiv = document.getElementById(fieldName + '-error');
    
    if (!validation.isValid) {
        errorDiv.textContent = validation.errors[0];
        errorDiv.style.display = 'block';
    } else {
        errorDiv.style.display = 'none';
        errorDiv.textContent = '';
    }
    
    return validation.isValid;
}

function signup() {
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();

    // Validate username
    if (!validateRegistrationField('username')) {
        return;
    }

    // Validate password
    if (!validateRegistrationField('password')) {
        return;
    }

    // Check if username already exists
    const existingUser = localStorage.getItem(username);
    if (existingUser) {
        document.getElementById('username-error').textContent = 'Username already exists. Please choose a different one.';
        document.getElementById('username-error').style.display = 'block';
        return;
    }

    // Store user credentials with encryption
    const encryptedPassword = encryptData(password);
    localStorage.setItem(username, JSON.stringify({ password: encryptedPassword }));

    // Set initial balance to 0
    localStorage.setItem('eth_balance_' + username, '0');

    // Create user profile
    createUserProfile(username, { theme: 'dark', notifications: true });

    // Set user as logged in
    localStorage.setItem(CONFIG.STORAGE_KEYS.ETH_USER, username);

    // Add registration transaction
    addTransaction(username, {
        type: 'registration',
        amount: 0,
        description: 'Account created',
        status: 'completed'
    });

    showToast('Sign up successful! Welcome to ETH Miner.', 'success');
    setTimeout(() => {
        window.location.href = 'eth-dashboard.html';
    }, 1500);
}