 function login() {
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;

    if (!username || !password) {
        alert("Please fill in username and password.");
        return;
    }

    const storedUser = localStorage.getItem(username);
    if (!storedUser) {
        alert("Username not found. Please sign up first.");
        return;
    }

    const userData = JSON.parse(storedUser);
    if (userData.password !== password) {
        alert("Incorrect password.");
        return;
    }

    localStorage.setItem('ethUser', username);
    window.location.href = "deposit-eth.html";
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