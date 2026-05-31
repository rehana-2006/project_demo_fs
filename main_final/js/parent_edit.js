const API_BASE = 'http://127.0.0.1:8000';
const token = localStorage.getItem('token');
if (!token) window.location.href = './sign_in.html';

// Load Profile
async function loadProfile() {
    try {
        const res = await fetch(`${API_BASE}/parents/me`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
            const data = await res.json();
            populateForm(data);
        } else {
            console.error("Failed to fetch profile");
        }
    } catch (err) {
        console.error(err);
    }
}

function populateForm(data) {
    document.getElementById('fullName').value = data.full_name || '';
    document.getElementById('phone').value = data.phone || '';
    // email is usually immutable or from user account, but let's assume it's display only or from profile
    // The current backend profile model doesn't strictly have email in the profile table (it's in Users), 
    // but we might have joined it or we can leave it empty if not returned. 
    // For now, checks if we returned it. Our API response model has it? No, ParentResponse has user_id. 
    // We'll skip email population or set a placeholder.
    document.getElementById('email').value = data.email || '';

    document.getElementById('location').value = data.location || '';

    // Skills (details JSON)
    if (data.details && data.details.skills) {
        const skills = data.details.skills;
        document.querySelectorAll('input[name="skills"]').forEach(cb => {
            if (skills.includes(cb.value)) cb.checked = true;
        });
    }

    if (data.details && data.details.experience_summary) {
        document.getElementById('experience').value = data.details.experience_summary;
    }

    // Children - Note: Current form is static for 2 children. 
    // We will just populate as many as we can fit or leave for now.
    // Ideally this form should be dynamic to add/remove children.
    // For this MVP step, we'll populate the first two if they exist.
    if (data.children) {
        if (data.children[0]) {
            const c1 = data.children[0];
            document.getElementById('child1Name').value = c1.name;
            document.getElementById('child1Age').value = c1.age;
            document.getElementById('child1Grade').value = c1.grade || '';
            document.getElementById('child1Status').value = c1.school_status;
            document.getElementById('child1Interests').value = c1.interests || '';
        }
        if (data.children[1]) {
            const c2 = data.children[1];
            document.getElementById('child2Name').value = c2.name;
            document.getElementById('child2Age').value = c2.age;
            document.getElementById('child2Grade').value = c2.grade || '';
            document.getElementById('child2Status').value = c2.school_status;
            document.getElementById('child2Interests').value = c2.interests || '';
        }
    }
}

// Handle Submit
document.getElementById('parentProfileEditForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(e.target);

    // Collect Skills
    const skills = [];
    document.querySelectorAll('input[name="skills"]:checked').forEach(cb => skills.push(cb.value));

    // Construct Payload
    const payload = {
        full_name: formData.get('fullName'),
        phone: formData.get('phone'),
        location: formData.get('location'),
        details: {
            skills: skills,
            experience_summary: formData.get('experience')
        }
        // Note: Children are complex to update via this simple PUT if we want to add/remove. 
        // Our backend PUT currently updates Parent fields. 
        // Updating children would require a separate endpoint or more complex logic 
        // which isn't fully in the PUT /parents/me logic yet (it only updates parent columns).
        // We will focus on updating Parent Profile info first.
    };

    try {
        const res = await fetch(`${API_BASE}/parents/me`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        if (res.ok) {
            alert("Profile Updated Successfully!");
            window.location.href = './parent_dash.html';
        } else {
            alert("Failed to update profile.");
        }
    } catch (err) {
        console.error(err);
        alert("Error updating profile.");
    }
});

loadProfile();
