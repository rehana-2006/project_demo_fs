function showPage(pageName, clickedButton) {
    // Hide all pages
    document.querySelectorAll(".page-section").forEach((page) => {
        page.classList.remove("active");
    });

    // Remove active class from all tabs
    document.querySelectorAll(".tab").forEach((tab) => {
        tab.classList.remove("active");
    });

    // Show selected page
    document.getElementById(pageName + "-page").classList.add("active");

    // Add active class to clicked tab
    if (clickedButton) {
        clickedButton.classList.add("active");
    } else {
        // Handle case where hero button is clicked (find corresponding tab)
        document.querySelectorAll(".tab").forEach((tab) => {
            if (tab.getAttribute("onclick").includes(pageName)) {
                tab.classList.add("active");
            }
        });
    }
}

// API AND DATA FETCHING LOGIC
const API_BASE = 'http://127.0.0.1:8000';
const token = localStorage.getItem('token');
let currentUserProfile = null;

// 1. Auth Check
if (!token) {
    window.location.href = './sign_in.html';
}

// 2. Fetch Profile
async function fetchProfile() {
    try {
        const res = await fetch(`${API_BASE}/parents/me`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!res.ok) {
            if (res.status === 401) {
                localStorage.removeItem('token');
                window.location.href = './sign_in.html';
            }
            throw new Error('Failed to fetch profile');
        }

        const profile = await res.json();
        currentUserProfile = profile; // Store globally for child selection
        renderProfile(profile);
    } catch (err) {
        console.error(err);
    }
}

function renderProfile(profile) {
    const container = document.querySelector('.profile-details');

    let childrenHtml = '';
    if (profile.children && profile.children.length > 0) {
        childrenHtml = '<ul>' + profile.children.map((child, idx) => `
                  <li>
                      <strong>Child ${idx + 1} (ID: ${child.id}):</strong> ${child.name}, Age ${child.age}. 
                      <em>${child.school_status}</em>. Interest: ${child.interests || 'N/A'}
                  </li>
              `).join('') + '</ul>';
    } else {
        childrenHtml = '<p>No children added yet.</p>';
    }

    container.innerHTML = `
            <div class="profile-info-card">
              <h4>Personal & Contact Details</h4>
              <p><strong>Name:</strong> ${profile.full_name}</p>
              <p><strong>Phone:</strong> ${profile.phone}</p>
              <p><strong>Location:</strong> ${profile.location}</p>
              <p><strong>Email:</strong> ${profile.email || 'N/A'}</p>
            </div>

            <div class="profile-info-card">
              <h4>My Skills & Experience</h4>
              <p><strong>Skills:</strong> ${profile.details.skills ? profile.details.skills.join(', ') : 'N/A'}</p>
              <p>
                <strong>Experience Summary:</strong> ${profile.details.experience_summary || 'N/A'}
              </p>
              <p><strong>Availability:</strong> ${profile.details.availability ? profile.details.availability.join(', ') : 'N/A'}</p>
            </div>

            <div class="profile-info-card">
              <h4>Children's Education & Safety</h4>
              <p><strong>Number of Children:</strong> ${profile.children.length}</p>
              ${childrenHtml}
              <p class="help-text">
                We are actively matching your children with our educational partners based on this information.
              </p>
            </div>
          `;
}

// 3. Fetch Jobs
let allJobs = []; // Store jobs globally for filtering

async function fetchJobs() {
    try {
        const res = await fetch(`${API_BASE}/jobs/`);
        allJobs = await res.json();
        renderJobs(allJobs);
    } catch (err) {
        console.error(err);
    }
}

function filterJobs() {
    const query = document.getElementById('jobSearchInput').value.toLowerCase();
    const filtered = allJobs.filter(job => {
        return (
            (job.title && job.title.toLowerCase().includes(query)) ||
            (job.description && job.description.toLowerCase().includes(query)) ||
            (job.location && job.location.toLowerCase().includes(query)) ||
            (job.job_type && job.job_type.toLowerCase().includes(query))
        );
    });
    renderJobs(filtered);
}

function renderJobs(jobs) {
    const container = document.querySelector('#browse-page .job-listings');
    if (jobs.length === 0) {
        container.innerHTML = '<p>No jobs available matching your criteria.</p>';
        return;
    }

    container.innerHTML = jobs.map(job => `
            <div class="job-card">
              <span class="urgent-badge">${job.job_type || 'Opportunity'}</span>
              <h3>${job.title}</h3>
              <p class="org-name">Recruiter ID: ${job.recruiter_id}</p>
              <p class="job-description">${job.description}</p>
              <div class="job-meta">
                <div class="job-meta-item">📍 ${job.location}</div>
                <div class="job-meta-item">⭐ ${job.salary_range}</div>
              </div>
              <div class="job-actions">
                <button class="btn btn-apply" onclick="applyJob(${job.id})">Apply Now</button>
              </div>
            </div>
          `).join('');
}

async function applyJob(jobId) {
    if (!confirm('Apply for this job?')) return;
    try {
        const res = await fetch(`${API_BASE}/jobs/${jobId}/apply`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
            alert('Applied successfully!');
            fetchMyApplications(); // refresh
        } else {
            const data = await res.json();
            alert('Failed: ' + (data.detail || 'Error'));
        }
    } catch (err) {
        alert('Error applying');
    }
}

// 4. Fetch Events (Educational Programs)
let allEvents = [];

async function fetchEvents() {
    try {
        const res = await fetch(`${API_BASE}/programs/`);
        allEvents = await res.json();
        renderEvents(allEvents);
    } catch (err) {
        console.error('Error fetching events:', err);
    }
}

function filterEvents() {
    // Implement if search input exists in Events tab
    const searchInput = document.querySelector('#events-page input[type="text"]');
    if (!searchInput) return;

    const query = searchInput.value.toLowerCase();
    const filtered = allEvents.filter(event => {
        return (
            (event.title && event.title.toLowerCase().includes(query)) ||
            (event.org_name && event.org_name.toLowerCase().includes(query)) ||
            (event.location && event.location.toLowerCase().includes(query))
        )
    });
    renderEvents(filtered);
}

// Attach listener for event search if not already valid
const eventSearchBtn = document.querySelector('#events-page button');
if (eventSearchBtn) {
    eventSearchBtn.onclick = filterEvents;
    const eventInput = document.querySelector('#events-page input[type="text"]');
    if (eventInput) eventInput.onkeyup = filterEvents;
}

function renderEvents(events) {
    const container = document.querySelector('#events-page .event-listings'); // Assuming specific class or add ID
    // Currently parent_dash.html has a section `.event-listings`. We will target that.
    // We might need to clear the static content first.
    // The original HTML had static cards. Check if `event-listings` exists.

    if (!container) return;

    if (events.length === 0) {
        container.innerHTML = '<h3>Upcoming Events</h3><p>No educational programs available at the moment.</p>';
        return;
    }

    const eventsHtml = events.map(event => `
            <div class="event-card">
                <span class="urgent-badge">${event.program_type || 'Program'}</span>
                <h3>${event.title}</h3>
                <p class="org-name">${event.org_name || 'Organization'}</p>
                <p class="event-description">${event.description}</p>
                <div class="event-meta">
                    <div class="event-meta-item">📍 ${event.location}</div>
                    <div class="event-meta-item">🗓️ ${event.start_date}</div>
                    <div class="event-meta-item">⏰ ${event.duration}</div>
                </div>
                <div class="event-actions">
                    <button class="btn btn-register" onclick="enrollChild(${event.id})">Register Child</button>
                </div>
            </div>
        `).join('');

    container.innerHTML = '<h3>Upcoming Events Near You</h3>' + eventsHtml;
}

async function enrollChild(programId) {
    if (!currentUserProfile || !currentUserProfile.children || currentUserProfile.children.length === 0) {
        alert("You need to add children to your profile first.");
        return;
    }

    // Simple selection logic
    let childOptions = currentUserProfile.children.map(c => `ID: ${c.id} - ${c.name}`).join('\n');
    let childIdInput = prompt(`Enter the ID of the child to enroll:\n${childOptions}`);

    if (!childIdInput) return;

    const childId = parseInt(childIdInput);
    if (isNaN(childId)) {
        alert("Invalid ID");
        return;
    }

    try {
        const res = await fetch(`${API_BASE}/programs/${programId}/enroll`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                child_id: childId,
                special_need_notes: "Enrolled via Dashboard"
            })
        });

        if (res.ok) {
            alert("Enrollment successful!");
            fetchMyApplications(); // Refresh My Applications/Enrollments
        } else {
            const data = await res.json();
            alert('Enrollment Failed: ' + (data.detail || 'Error'));
        }
    } catch (err) {
        console.error(err);
        alert('Error enrolling');
    }
}

// 5. Fetch My Applications & Enrollments
async function fetchMyApplications() {
    try {
        const res = await fetch(`${API_BASE}/jobs/applications/my`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const apps = await res.json();

        // Also fetch enrollments
        const res2 = await fetch(`${API_BASE}/programs/enrollments/my`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const enrolls = await res2.json();

        renderMyActivity(apps, enrolls);
    } catch (err) {
        console.error(err);
    }
}

function renderMyActivity(apps, enrolls) {
    const container = document.querySelector('#applications-page .job-listings');
    // We will repurpose this container or clear it.
    // It currently has static content.

    let html = '';

    // Render Job Applications
    if (apps.length > 0) {
        html += `<h3>Job Applications</h3>`;
        html += apps.map(app => `
                <div class="application-card">
                    <div class="application-info">
                        <h3>${app.job_title || 'Job Application'}</h3>
                        <p class="org-name">${app.org_name || 'Organization'}</p>
                        <p class="applied-date">Status: <strong>${app.status}</strong></p>
                    </div>
                </div>
            `).join('');
    } else {
        html += `<h3>Job Applications</h3><p>No job applications yet.</p>`;
    }

    // Render Enrollments
    if (enrolls.length > 0) {
        html += `<hr style="margin: 20px 0;"><h3>Program Enrollments</h3>`;
        html += enrolls.map(en => `
                 <div class="application-card" style="border-left: 5px solid #28a745;">
                    <div class="application-info">
                        <h3>${en.program_title || 'Program'}</h3>
                        <p class="org-name">${en.org_name || 'Educator'}</p>
                        <p>Child: ${en.child_name}</p>
                        <p class="applied-date">Status: <strong>${en.status}</strong></p>
                    </div>
                </div>
            `).join('');
    } else {
        html += `<hr style="margin: 20px 0;"><h3>Program Enrollments</h3><p>No enrollments yet.</p>`;
    }

    container.innerHTML = html;
}

// Initialize
fetchProfile();
fetchJobs();
fetchEvents();
fetchMyApplications();
