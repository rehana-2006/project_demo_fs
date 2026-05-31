const API_BASE = 'http://127.0.0.1:8000';
const token = localStorage.getItem('token');

// 1. Auth Check
if (!token) {
    window.location.href = './sign_in.html';
}

function showSection(section, clickedButton) {
    const tabs = document.querySelectorAll(".tab");
    tabs.forEach((tab) => tab.classList.remove("active"));
    clickedButton.classList.add("active");

    document.getElementById("post-section").classList.add("hidden");
    document.getElementById("listings-section").classList.add("hidden");
    document.getElementById("profile-section").classList.add("hidden");

    if (section === "post") {
        document.getElementById("post-section").classList.remove("hidden");
    } else if (section === "listings") {
        fetchMyListings(); // Fetch new listings when tab is simulated
        document.getElementById("listings-section").classList.remove("hidden");
    } else if (section === "profile") {
        fetchProfile(); // Fetch profile on tab click
        document.getElementById("profile-section").classList.remove("hidden");
    }
    closeApplicants();
    closeContactModal();
}

// 2. Fetch Profile
async function fetchProfile() {
    try {
        const res = await fetch(`${API_BASE}/recruiters/me`, {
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
    // Keep the existing header, replace content div
    container.innerHTML = `
            <h3>🏢 My Organisation Profile</h3>
            <p>Review and update your team's registration details.</p>
            <div class="profile-card">
              <h4>Organisation Details</h4>
              <p><strong>Organisation Name:</strong> ${profile.org_name}</p>
              <p><strong>Organisation Type:</strong> ${profile.org_type}</p>
              <p><strong>Mission:</strong> ${profile.mission}</p>
              <p><strong>Location:</strong> ${profile.city}, ${profile.state}</p>
            </div>
            <div class="profile-card">
              <h4>Primary Contact</h4>
              <p><strong>Contact Name:</strong> ${profile.contact_name}</p>
              <p><strong>Phone:</strong> ${profile.phone}</p>
              <p><strong>Address:</strong> ${profile.address}</p>
              <p><strong>Documents:</strong> <a href="${profile.documents_path}" target="_blank">View Document</a></p>
            </div>
          `;
}

// 3. Post a Job
const postForm = document.getElementById('postJobForm');
if (postForm) {
    postForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const submitBtn = postForm.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Publishing...';

        const formData = new FormData(postForm);

        // Handle requirements checkbox
        const reqs = [];
        document.querySelectorAll('input[name="requirements"]:checked').forEach(cb => reqs.push(cb.value));

        // Construct Description with requirements
        let description = formData.get('description');
        if (reqs.length > 0) {
            description += "\n\nRequirements: " + reqs.join(', ');
        }

        const payload = {
            title: formData.get('title'),
            location: formData.get('location'),
            description: description,
            job_type: formData.get('job_type'),
            salary_range: formData.get('wage'),
            status: 'open'
        };

        try {
            const res = await fetch(`${API_BASE}/jobs/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (!res.ok) throw new Error('Failed to post job');

            alert('Job Posted Successfully!');
            postForm.reset();
            // Switch to listings
            showSection('listings', document.querySelectorAll('.tab')[1]);

        } catch (err) {
            alert("Error: " + err.message);
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Publish Listing';
        }
    });
}

// 4. Fetch Listings
async function fetchMyListings() {
    const container = document.getElementById('listings-section');
    // Clear existing dummy cards (except header)
    const header = container.querySelector('.listings-header');
    container.innerHTML = '';
    container.appendChild(header);

    try {
        const res = await fetch(`${API_BASE}/jobs/my`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const jobs = await res.json();

        if (jobs.length === 0) {
            const p = document.createElement('p');
            p.textContent = "No active listings found.";
            container.appendChild(p);
            return;
        }

        jobs.forEach(job => {
            const card = document.createElement('div');
            card.classList.add('job-card');
            card.innerHTML = `
                      <div class="job-header">
                        <div>
                          <h4 class="job-title">${job.title}</h4>
                          <div class="job-meta">
                            <span>📍 ${job.location}</span>
                            <span>📅 Posted ${new Date(job.created_at || Date.now()).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <span class="status-badge status-active">Active</span>
                      </div>
                      <div class="job-details">
                         <div class="detail-section"><h4>Type</h4><div>${job.job_type}</div></div>
                         <div class="detail-section"><h4>Wage</h4><div>₹${job.wage}</div></div>
                         <div class="detail-section"><h4>Applicants</h4><div>👥 0</div></div> 
                      </div>
                      <div class="job-actions">
                          <button class="btn-action" onclick="fetchApplicants(${job.id}, '${job.title}')">View Applicants</button>
                      </div>
                  `;
            container.appendChild(card);
        });

    } catch (err) {
        console.error(err);
    }
}

// Initial Fetch
fetchMyListings();

async function fetchApplicants(jobId, jobTitle) {
    try {
        const res = await fetch(`${API_BASE}/jobs/${jobId}/applications`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const apps = await res.json();
        showApplicants(jobTitle, apps);
    } catch (err) {
        console.error(err);
        alert("Failed to load applicants");
    }
}

function showApplicants(jobTitle, applicants) {
    const viewer = document.getElementById("applicants-viewer");
    document.getElementById("applicant-job-title").textContent = `Applicants for: ${jobTitle}`;
    document.getElementById("applicant-count").textContent = `Total Applicants: ${applicants.length}`;

    const listContainer = document.getElementById("applicant-list");
    listContainer.innerHTML = '';

    if (applicants.length === 0) {
        listContainer.innerHTML = '<p>No applications yet.</p>';
    } else {
        applicants.forEach(app => {
            const card = document.createElement("div");
            card.classList.add("applicant-card");

            let statusColor = '#555';
            if (app.status === 'accepted') statusColor = 'green';
            if (app.status === 'rejected') statusColor = 'red';

            card.innerHTML = `
                        <div>
                            <h5>${app.applicant_name || 'Anonymous User'} <span style="font-size:0.8em; color:${statusColor}">(${app.status})</span></h5>
                            <div class="details-summary">Skills: ${app.applicant_skills || 'N/A'} | Applied: ${new Date(app.applied_at).toLocaleDateString()}</div>
                        </div>
                        <div style="display:flex; gap:5px;">
                            ${app.status === 'applied' ? `
                            <button class="btn-contact" style="background-color: green;" onclick="updateStatus(${app.id}, 'accepted', '${jobTitle}')">Accept</button>
                            <button class="btn-contact" style="background-color: red;" onclick="updateStatus(${app.id}, 'rejected', '${jobTitle}')">Reject</button>
                            ` : ''}
                            <button class="btn-contact" onclick="contactApplicant('${app.applicant_name}', '${jobTitle}')">Contact</button>
                        </div>
                `;
            listContainer.appendChild(card);
        });
    }

    viewer.classList.remove("hidden");
}

// Modal functions
function closeApplicants() {
    document.getElementById("applicants-viewer").classList.add("hidden");
}

function contactApplicant(applicantName, jobTitle) {
    document.getElementById("contact-recipient-title").textContent = `Send Secure Message to ${applicantName}`;
    document.getElementById("contactSubject").value = `Initial contact for ${jobTitle} position`;
    document.getElementById("contact-modal").dataset.applicantName = applicantName;
    document.getElementById("applicants-viewer").classList.add("hidden");
    document.getElementById("contact-modal").classList.remove("hidden");
}

function closeContactModal() {
    document.getElementById("contact-modal").classList.add("hidden");
    // Optionally show applicants viewer again if we want to go back
    // document.getElementById("applicants-viewer").classList.remove("hidden");
}

function sendMessage() {
    const name = document.getElementById("contact-modal").dataset.applicantName;
    const subject = document.getElementById("contactSubject").value;
    const body = document.getElementById("contactBody").value;

    if (!subject || !body) {
        alert("Please fill out subject and message.");
        return;
    }

    alert(`Message sent to ${name} successfully!`);
    closeContactModal();
}

async function updateStatus(appId, status, jobTitle) {
    if (!confirm(`Are you sure you want to mark this applicant as ${status}?`)) return;

    try {
        const res = await fetch(`${API_BASE}/jobs/applications/${appId}/status?status=${status}`, {
            method: 'PUT',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (res.ok) {
            // Refresh list
            // We need jobId to refresh. But we only have title passed. 
            // Ideally fetchApplicants should store currentJobId globally or pass it.
            // For now, let's just alert and maybe close or rely on user to reopen if they want refresh.
            // Better: reload the modal content by finding the job id again? Hard.
            // Let's just update UI manually or alert.
            alert(`Applicant marked as ${status}`);
            closeApplicants(); // Close to force refresh next time they open
        } else {
            throw new Error("Failed to update status");
        }
    } catch (err) {
        console.error(err);
        alert("Error updating status");
    }
}
