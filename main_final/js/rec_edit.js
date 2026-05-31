const API_BASE = 'http://127.0.0.1:8000';
const token = localStorage.getItem('token');
if (!token) window.location.href = './sign_in.html';

async function loadProfile() {
    try {
        const res = await fetch(`${API_BASE}/recruiters/me`, {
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
    document.getElementById('orgName').value = data.org_name || '';
    document.getElementById('orgType').value = data.org_type || 'ngo'; // Default
    document.getElementById('description').value = data.mission || '';

    document.getElementById('contactName').value = data.contact_name || '';
    // jobTitle isn't in Recruiter schema explicitly.

    document.getElementById('email').value = data.email || '';
    document.getElementById('phone').value = data.phone || '';
    document.getElementById('website').value = data.website || ''; // website missing from schema? Let's check. 
    // RecruiterBase schema: org_name, org_type, mission, contact_name, phone, address, city, state, pincode, documents_path.
    // No website. We'll skip populating or populate if we add it. 
    // We can just leave it blank or not error if it's missing.

    document.getElementById('address').value = data.address || '';
    document.getElementById('city').value = data.city || '';
    document.getElementById('state').value = data.state || '';
    document.getElementById('pincode').value = data.pincode || '';
    document.getElementById('country').value = data.country || 'India'; // schema missing country
}

document.getElementById('ngoProfileEditForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);

    const payload = {
        org_name: formData.get('orgName'),
        org_type: formData.get('orgType'),
        mission: formData.get('description'),
        contact_name: formData.get('contactName'),
        phone: formData.get('phone'),
        address: formData.get('address'),
        city: formData.get('city'),
        state: formData.get('state'),
        pincode: formData.get('pincode')
        // website, country skipped as they aren't in schema
    };

    try {
        const res = await fetch(`${API_BASE}/recruiters/me`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        if (res.ok) {
            alert("Profile Updated Successfully!");
            window.location.href = './rec_dash.html';
        } else {
            alert("Failed to update profile.");
        }
    } catch (err) {
        console.error(err);
        alert("Error updating profile.");
    }
});

loadProfile();
