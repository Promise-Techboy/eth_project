 function login() {
            const username = document.getElementById('username').value.trim();
            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirm_password').value;

            console.log(password);
            
            if (!username || !email || !password || !confirmPassword) {
                alert("Please fill in both name and email.");
                return;
            }


            if(password !== confirmPassword) {
                alert("Password not matched");
                return;
            }

            localStorage.setItem('ethUser', username);
            localStorage.setItem('ethEmail', email);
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