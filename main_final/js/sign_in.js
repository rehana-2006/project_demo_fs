const loginForm = document.getElementById('loginForm');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const loginBtn = document.getElementById('loginBtn');

// Create error message element
const errorMsg = document.createElement('p');
errorMsg.style.color = 'red';
errorMsg.style.fontSize = '0.9em';
errorMsg.style.marginTop = '10px';
errorMsg.style.display = 'none';
loginForm.appendChild(errorMsg);

// Diagnostic code removed

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Reset state
    loginBtn.disabled = true;
    loginBtn.textContent = 'Signing In...';
    errorMsg.style.display = 'none';
    errorMsg.textContent = '';

    const formData = new FormData();
    // Ensure lowercase email to match backend storage usually
    formData.append('username', emailInput.value.trim().toLowerCase());
    formData.append('password', passwordInput.value);

    try {
        const response = await fetch('http://127.0.0.1:8000/auth/login', {
            method: 'POST',
            body: formData,

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || 'Login failed');
        }

        // Save token
        localStorage.setItem('token', data.access_token);
        localStorage.setItem('user_role', data.role); // Useful for other pages

        // Role based redirect
        const role = data.role;
        // alert(`Login Successful as ${role}!`); // Removed annoyed alert

        if (role === 'admin') {
            window.location.href = './admin.html';
        } else if (role === 'parent') {
            window.location.href = './parent_dash.html';
        } else if (role === 'recruiter') {
            window.location.href = './rec_dash.html';
        } else if (role === 'educator') {
            window.location.href = './edu_dash.html';
        } else {
            window.location.href = '../index.html';
        }

    } catch (error) {
        console.error("Login Error:", error);
        errorMsg.textContent = 'Error: ' + error.message;
        errorMsg.style.display = 'block';
    } finally {
        loginBtn.disabled = false;
        loginBtn.textContent = 'Sign In';
    }
});
