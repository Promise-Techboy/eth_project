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

async function signup() {
    const username = document.getElementById('username').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();
    const referralCode = getQueryParam('ref');

    // Validate username
    if (!validateRegistrationField('username')) {
        return;
    }

    // Validate email
    if (!validateRegistrationField('email')) {
        return;
    }

    // Validate password
    if (!validateRegistrationField('password')) {
        return;
    }

    const response = await API_MODULE.register({ username, email, password, referralCode });
    if (response && response.token) {
        setAuthToken(response.token);
        localStorage.setItem(CONFIG.STORAGE_KEYS.ETH_USER, response.user.username);
        localStorage.setItem(CONFIG.STORAGE_KEYS.ETH_EMAIL, response.user.email || '');

        showToast('Sign up successful! Redirecting...', 'success');
        setTimeout(() => {
            window.location.href = 'eth-dashboard.html';
        }, 1500);
        return;
    }

    // Fallback to local registration if backend is unavailable
    const existingUser = localStorage.getItem(username);
    if (existingUser) {
        document.getElementById('username-error').textContent = 'Username already exists. Please choose a different one.';
        document.getElementById('username-error').style.display = 'block';
        return;
    }

    const encryptedPassword = encryptData(password);
    localStorage.setItem(username, JSON.stringify({ password: encryptedPassword }));
    localStorage.setItem('eth_balance_' + username, '0');
    createUserProfile(username, { theme: 'dark', notifications: true, email });
    localStorage.setItem(CONFIG.STORAGE_KEYS.ETH_USER, username);
    localStorage.setItem(CONFIG.STORAGE_KEYS.ETH_EMAIL, email);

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

function getQueryParam(name) {
    const params = new URLSearchParams(window.location.search);
    return params.get(name);
}

window.addEventListener('DOMContentLoaded', () => {
    const referrer = getQueryParam('ref');
    if (referrer) {
        const info = document.getElementById('referrer-info');
        if (info) {
            info.textContent = `Referred by: ${referrer}`;
            info.style.margin = '0 0 1rem';
            info.style.color = '#8eedff';
        }
    }
});