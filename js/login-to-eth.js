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