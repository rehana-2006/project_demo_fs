const API_BASE = 'http://127.0.0.1:8000';
const token = localStorage.getItem('token');

// Auth Check
if (!token) {
    window.location.href = './sign_in.html';
}

async function loadProfile() {
    try {
        const res = await fetch(`${API_BASE}/educators/me`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!res.ok) {
            if (res.status === 401) {
                window.location.href = './sign_in.html';
                return;
            }
            throw new Error("Failed to fetch profile");
        }

        const data = await res.json();
        const docsPath = "./../assets/sample_docs/" + (data.documents_path || "default.pdf");

        // Populate fields
        document.getElementById('orgName').value = data.org_name || '';
        document.getElementById('orgType').value = data.org_type || 'school';
        document.getElementById('description').value = data.mission || '';

        // Handle optional fields that might be null
        document.getElementById('capacity').value = data.capacity || '';
        document.getElementById('ageRange').value = data.target_age_range || '';

        // Specializations
        // Currently stored as JSON/Dict in backend: specialization: Dict[str, Any]
        // If we stored it as a list of strings called 'areas' inside the dict, we parse it.
        // Or if we stored it directly. Let's assume it's like Parent skills (list of strings).
        // Checking schemas/profiles.py: specialization: Dict[str, Any]
        // The form uses checkboxes. We need to handle this mapping.
        if (data.specialization && data.specialization.areas) {
            const areas = data.specialization.areas;
            document.querySelectorAll('input[name="specialization"]').forEach(cb => {
                if (areas.includes(cb.value)) cb.checked = true;
            });
        }

        document.getElementById('contactName').value = data.contact_name || '';
        // jobTitle isn't in Educator model explicitly but often part of contact info. 
        // We will skip or check if we added it to schema. Schema doesn't have job_title.

        document.getElementById('email').value = data.email || '';
        document.getElementById('phone').value = data.phone || '';
        // website not in schema.

        document.getElementById('address').value = data.address || '';
        document.getElementById('city').value = data.city || '';
        document.getElementById('state').value = data.state || '';
        document.getElementById('website').value = data.website || '';
        // pincode
        document.getElementById('pincode').value = data.pincode || '';
    } catch (err) {
        console.error(err);
    }
}

document.getElementById('educationalProfileEditForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);

    const areas = [];
    document.querySelectorAll('input[name="specialization"]:checked').forEach(cb => areas.push(cb.value));

    const payload = {
        org_name: formData.get('orgName'),
        org_type: formData.get('orgType'),
        mission: formData.get('description'),
        capacity: parseInt(formData.get('capacity')),
        target_age_range: formData.get('ageRange'),
        specialization: { areas: areas },
        contact_name: formData.get('contactName'),
        phone: formData.get('phone'),
        address: formData.get('address'),
        city: formData.get('city'),
        state: formData.get('state')
        // pincode not in form explicitly but required by schema? Check form.
    };

    // Add pincode if input exists, otherwise ignore
    const pincodeInput = document.getElementById('pincode');
    if (pincodeInput) payload.pincode = pincodeInput.value;


    try {
        const res = await fetch(`${API_BASE}/educators/me`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        if (res.ok) {
            alert("Profile Updated Successfully!");
            window.location.href = './edu_dash.html';
        } else {
            alert("Failed to update profile.");
        }
    } catch (err) {
        console.error(err);
        alert("Error updating profile.");
    }
});

loadProfile();
