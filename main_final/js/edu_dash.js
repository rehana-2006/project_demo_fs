const API_BASE = 'http://127.0.0.1:8000';
const token = localStorage.getItem('token');

if (!token) {
    window.location.href = './sign_in.html';
}

function showSection(section, clickedButton) {
    const tabs = document.querySelectorAll('.tab');
    tabs.forEach(tab => tab.classList.remove('active'));
    if (clickedButton) clickedButton.classList.add('active');

    document.getElementById('post-section').classList.add('hidden');
    document.getElementById('enrollments-section').classList.add('hidden');
    document.getElementById('profile-section').classList.add('hidden');

    if (section === 'post') {
        document.getElementById('post-section').classList.remove('hidden');
    } else if (section === 'enrollments') {
        fetchMyPrograms();
        document.getElementById('enrollments-section').classList.remove('hidden');
    } else if (section === 'profile') {
        fetchProfile();
        document.getElementById('profile-section').classList.remove('hidden');
    }
}

// Fetch Profile
async function fetchProfile() {
    try {
        const res = await fetch(`${API_BASE}/educators/me`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) throw new Error('Failed to fetch profile');
        const profile = await res.json();
        renderProfile(profile);
    } catch (err) {
        console.error(err);
    }
}

function renderProfile(profile) {
    const container = document.getElementById('profile-section');
    container.innerHTML = `
                <h3>🏢 My Organisation Profile</h3>
                <p>Review and update your educational capacity and contact details.</p>
                <div class="profile-card">
                    <h4>Organisation Details</h4>
                    <p><strong>Organisation Name:</strong> ${profile.org_name}</p>
                    <p><strong>Organisation Type:</strong> ${profile.org_type}</p>
                    <p><strong>Capacity:</strong> ${profile.capacity}</p>
                    <p><strong>Target Age Range:</strong> ${profile.target_age_range || profile.age_range}</p>
                </div>
                <div class="profile-card">
                    <h4>Specialization & Focus</h4>
                    <p><strong>Core Expertise:</strong> ${profile.specialization ? (profile.specialization.areas ? profile.specialization.areas.join(', ') : profile.specialization) : 'N/A'}</p>
                    <p><strong>Primary Contact:</strong> ${profile.contact_name}</p>
                    <p><strong>Contact Info:</strong> ${profile.phone}</p>
                    <p><strong>Address:</strong> ${profile.address}</p>
                </div>
            `;
}

// Post Program
const postForm = document.getElementById('postProgramForm');
if (postForm) {
    postForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const submitBtn = postForm.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Publishing...';

        const formData = new FormData(postForm);
        const payload = Object.fromEntries(formData.entries());

        try {
            const res = await fetch(`${API_BASE}/programs/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (!res.ok) throw new Error('Failed to post program');

            alert('Program Published Successfully!');
            postForm.reset();
            // Switch to enrollments/listings
            showSection('enrollments', document.querySelectorAll('.tab')[1]);

        } catch (err) {
            alert("Error: " + err.message);
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Publish Program';
        }
    });
}

// Fetch Programs (My Enrollments tab content)
async function fetchMyPrograms() {
    const container = document.getElementById('enrollments-section');
    container.innerHTML = '<h3>My Educational Programs</h3><p>Loading...</p>';

    try {
        const res = await fetch(`${API_BASE}/programs/my`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const programs = await res.json();

        if (programs.length === 0) {
            container.innerHTML = '<h3>My Educational Programs</h3><p>No programs posted yet.</p>';
            return;
        }

        container.innerHTML = '<h3>My Educational Programs</h3>';

        programs.forEach(prog => {
            const card = document.createElement('div');
            card.classList.add('enrollment-card'); // reusing class
            card.innerHTML = `
                         <div class="job-header">
                            <div>
                                <h4 class="job-title">${prog.title}</h4>
                                <div class="job-meta">
                                    <span>Type: ${prog.program_type}</span>
                                    <span>Age: ${prog.target_age_group}</span>
                                </div>
                            </div>
                            <span class="status-badge status-enrolled">Active</span>
                        </div>
                        <div class="enrollment-details">
                            <div><strong>Start Date:</strong> ${prog.start_date}</div>
                            <div><strong>Duration:</strong> ${prog.duration}</div>
                            <div><strong>Capacity:</strong> ${prog.capacity}</div>
                            <div><strong>Location:</strong> ${prog.location}</div>
                        </div>
                        <div class="enrollment-actions">
                             <button class="btn-action btn-view" onclick="viewEnrollments(${prog.id}, '${prog.title}')">View Enrollments</button>
                        </div>
                    `;
            container.appendChild(card);
        });

    } catch (err) {
        console.error(err);
        container.innerHTML = '<p>Error loading programs.</p>';
    }
}

async function viewEnrollments(progId, progTitle) {
    const modal = document.getElementById('enrollment-modal');
    const title = document.getElementById('modal-title');
    const list = document.getElementById('enrollment-list');

    title.textContent = `Enrollments for: ${progTitle}`;
    list.innerHTML = '<p>Loading...</p>';
    modal.classList.remove('hidden');
    modal.style.display = 'flex';

    try {
        const res = await fetch(`${API_BASE}/programs/${progId}/enrollments`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const enrollments = await res.json();

        if (enrollments.length === 0) {
            list.innerHTML = '<p>No enrollments found for this program.</p>';
            return;
        }

        let html = '<table style="width:100%; border-collapse: collapse;"><thead><tr style="background:#f0f0f0; text-align:left;"><th>Child</th><th>Age</th><th>Parent</th><th>Status</th></tr></thead><tbody>';

        enrollments.forEach(enr => {
            let actions = '';
            if (enr.status === 'applied' || enr.status === 'pending') {
                actions = `
                            <button class="btn-action btn-approve" style="padding:4px 8px; font-size:0.8em;" onclick="updateStatus(${enr.id}, 'enrolled')">Approve</button>
                            <button class="btn-action btn-request" style="padding:4px 8px; font-size:0.8em; background-color:red; color:white;" onclick="updateStatus(${enr.id}, 'rejected')">Reject</button>
                        `;
            }

            html += `
                        <tr style="border-bottom: 1px solid #eee;">
                            <td style="padding:10px;">${enr.child_name || 'N/A'}</td>
                            <td style="padding:10px;">${enr.child_age || '-'}</td>
                            <td style="padding:10px;">${enr.parent_name || 'N/A'}</td>
                            <td style="padding:10px;">
                                <span class="status-badge ${enr.status === 'enrolled' ? 'status-enrolled' : 'status-pending'}">${enr.status}</span>
                                <div style="margin-top:5px;">${actions}</div>
                            </td>
                        </tr>
                    `;
        });
        html += '</tbody></table>';
        list.innerHTML = html;

    } catch (err) {
        console.error(err);
        list.innerHTML = '<p>Error fetching enrollments.</p>';
    }
}

async function updateStatus(enrollmentId, status) {
    if (!confirm(`Are you sure you want to change status to ${status}?`)) return;

    try {
        const res = await fetch(`${API_BASE}/programs/enrollments/${enrollmentId}/status?status=${status}`, {
            method: 'PUT',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (res.ok) {
            alert(`Status updated to ${status}`);
            closeModal(); // Close to force refresh
        } else {
            throw new Error("Failed to update status");
        }
    } catch (err) {
        console.error(err);
        alert("Error updating status");
    }
}

function closeModal() {
    const modal = document.getElementById('enrollment-modal');
    modal.classList.add('hidden');
    modal.style.display = 'none';
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Default view
    document.getElementById('enrollments-section').classList.add('hidden');
    document.getElementById('profile-section').classList.add('hidden');

    // Ensure hidden class works 
    const modal = document.getElementById('enrollment-modal');
    if (modal) modal.style.display = 'none';
});
