const form = document.getElementById('educationalRegistrationForm');
const submitBtn = document.getElementById('submitBtn');

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    submitBtn.disabled = true;
    submitBtn.textContent = 'Registering...';

    try {
        const formData = new FormData(form);
        const email = formData.get('email');
        const password = formData.get('password');

        // 1. Register User
        const registerRes = await fetch('http://127.0.0.1:8000/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: email,
                password: password,
                role: 'educator'
            })
        });

        if (!registerRes.ok) {
            const err = await registerRes.json();
            throw new Error(err.detail || 'Registration failed');
        }

        // 2. Login
        const loginData = new FormData();
        loginData.append('username', email);
        loginData.append('password', password);
        const loginRes = await fetch('http://127.0.0.1:8000/auth/login', {
            method: 'POST',
            body: loginData
        });

        if (!loginRes.ok) throw new Error('Login failed');
        const tokenData = await loginRes.json();
        const token = tokenData.access_token;
        localStorage.setItem('token', token);

        // 3. Create Profile
        // Collect multiple checkboxes for specialization
        const specializations = Array.from(formData.getAll('specialization'));

        const profileData = {
            org_name: formData.get('orgName'),
            org_type: formData.get('orgType'),
            mission: formData.get('description'),
            capacity: parseInt(formData.get('capacity')),
            target_age_range: formData.get('ageRange'),
            specialization: { areas: specializations },
            contact_name: formData.get('contactName'),
            phone: formData.get('phone'),
            address: formData.get('address'),
            city: formData.get('city'),
            state: formData.get('state'),
            pincode: formData.get('pincode'),
            documents_path: "documents_uploaded" // Placeholder as file upload handling is complex without backend support
        };

        const profileRes = await fetch('http://127.0.0.1:8000/educators/profile', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(profileData)
        });

        if (!profileRes.ok) {
            const err = await profileRes.json();
            throw new Error(err.detail || 'Profile creation failed');
        }

        // Success
        document.getElementById('successMessage').style.display = 'block';
        window.scrollTo(0, 0);
        setTimeout(() => {
            window.location.href = './edu_dash.html';
        }, 2000);

    } catch (error) {
        alert('Error: ' + error.message);
        submitBtn.disabled = false;
        submitBtn.textContent = 'Register Organisation';
    }
});
