// Child counter logic
let currentChild = 2; // Start counter at the next hidden block

function addChildBlock() {
    const nextBlockId = "child" + currentChild + "Block";
    const nextBlock = document.getElementById(nextBlockId);
    const addButton = document.querySelector(".btn-addChild");
    const limitMessage = document.getElementById("limitMessage");

    if (nextBlock) {
        // Show the next hidden block
        nextBlock.style.display = "block";
        currentChild++;
    }

    // If the maximum block (Child 3) has been shown, hide the button
    if (currentChild > 3) {
        addButton.style.display = "none";
        limitMessage.style.display = "block";
    }
}

const form = document.getElementById('parentRegForm');
const submitBtn = document.getElementById('submitBtn');

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    submitBtn.disabled = true;
    submitBtn.textContent = 'Processing...';

    try {
        // 1. Collect Data
        const formData = new FormData(form);
        const email = formData.get('email');
        const password = formData.get('password');

        // 2. Register User
        const registerRes = await fetch('http://127.0.0.1:8000/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: email,
                password: password,
                role: 'parent'
            })
        });

        if (!registerRes.ok) {
            const err = await registerRes.json();
            throw new Error(err.detail || 'Registration failed');
        }

        // 3. Login to get token
        const loginData = new FormData();
        loginData.append('username', email);
        loginData.append('password', password);

        const loginRes = await fetch('http://127.0.0.1:8000/auth/login', {
            method: 'POST',
            body: loginData
        });

        if (!loginRes.ok) throw new Error('Login after registration failed');
        const tokenData = await loginRes.json();
        const token = tokenData.access_token;
        localStorage.setItem('token', token);

        // 4. Construct Profile Data
        const skills = Array.from(formData.getAll('skills'));
        const availability = Array.from(formData.getAll('availability'));

        // Collect Children
        const children = [];
        for (let i = 1; i <= 3; i++) {
            const name = formData.get(`child${i}Name`);
            if (name) {
                children.push({
                    name: name,
                    age: parseInt(formData.get(`child${i}Age`) || 0),
                    grade: formData.get(`child${i}Grade`) || null,
                    school_status: formData.get(`child${i}Status`) || 'not_applicable',
                    interests: formData.get(`child${i}Interests`) || null
                });
            }
        }

        const profileData = {
            full_name: formData.get('fullName'),
            phone: formData.get('phone'),
            location: formData.get('location'),
            details: {
                skills: skills,
                experience_summary: formData.get('experience'),
                availability: availability
            },
            children: children
        };

        // 5. Create Profile
        const profileRes = await fetch('http://127.0.0.1:8000/parents/profile', {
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
            window.location.href = './parent_dash.html';
        }, 2000);

    } catch (error) {
        alert('Error: ' + error.message);
        submitBtn.disabled = false;
        submitBtn.textContent = 'Create Profile';
    }
});
