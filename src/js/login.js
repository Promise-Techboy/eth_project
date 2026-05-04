 function validateLoginField(fieldName) {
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

async function login() {
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;

    if (!validateLoginField('username')) {
        return;
    }

    if (!validateLoginField('password')) {
        return;
    }

    const response = await API_MODULE.login({ username, password });
    if (response && response.token) {
        setAuthToken(response.token);
        localStorage.setItem(CONFIG.STORAGE_KEYS.ETH_USER, response.user.username);
        localStorage.setItem(CONFIG.STORAGE_KEYS.ETH_EMAIL, response.user.email || '');

        showToast('Login successful! Redirecting...', 'success');
        setTimeout(() => {
            window.location.href = 'eth-dashboard.html';
        }, 1000);

        return;
    }

    // Fallback to local login if backend is unavailable
    const storedUser = localStorage.getItem(username);
    if (!storedUser) {
        document.getElementById('username-error').textContent = 'Username not found. Please sign up first.';
        document.getElementById('username-error').style.display = 'block';
        return;
    }

    try {
        const userData = JSON.parse(storedUser);
        const storedPassword = decryptData(userData.password);

        if (storedPassword !== password) {
            document.getElementById('password-error').textContent = 'Incorrect password.';
            document.getElementById('password-error').style.display = 'block';
            return;
        }
    } catch (error) {
        document.getElementById('password-error').textContent = 'Login error. Please try again.';
        document.getElementById('password-error').style.display = 'block';
        return;
    }

    localStorage.setItem(CONFIG.STORAGE_KEYS.ETH_USER, username);
    updateUserProfile(username, { lastLogin: new Date().toISOString() });

    showToast('Login successful! Redirecting...', 'success');
    setTimeout(() => {
        window.location.href = 'eth-dashboard.html';
    }, 1000);
}

// Mining animation for ETH logo
function animateMining() {
    const logos = document.querySelectorAll('.eth-logo');
    if (logos.length === 0) return;

    let angle = 0;
    setInterval(() => {
        // Simulate mining vibration
        const shakeX = Math.sin(angle) * 5;
        const shakeY = Math.cos(angle) * 5;
        const scale = 1 + Math.sin(angle * 2) * 0.1; // Pulse scale
        logos.forEach(logo => {
            logo.style.transform = `translateY(-50%) translate(${shakeX}px, ${shakeY}px) scale(${scale})`;
        });
        angle += 0.1;
    }, 50);
}

// Start animation on page load
window.addEventListener('load', animateMining);