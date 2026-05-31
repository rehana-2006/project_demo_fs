const API_BASE = 'http://127.0.0.1:8000';
const token = localStorage.getItem('token');

if (!token) {
    window.location.href = './sign_in.html';
}

// Simple JS for tab switching
function showAdminSection(sectionId, clickedButton) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });

    // Remove active class from all tabs
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
    });

    // Show selected section
    document.getElementById(sectionId + '-section').classList.add('active');

    // Add active class to clicked tab
    if (clickedButton) {
        clickedButton.classList.add('active');
    }

    if (sectionId === 'overview') fetchStats();
    if (sectionId === 'users') fetchPendingVerifications();
    if (sectionId === 'tracking') fetchTracking();
    if (sectionId === 'content') fetchIncidents();
}

async function fetchStats() {
    try {
        const res = await fetch(`${API_BASE}/admin/stats`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) throw new Error("Failed to fetch stats (Are you admin?)");
        const stats = await res.json();

        // Update DOM (Using fixed indices based on HTML structure)
        const cards = document.querySelectorAll('#overview-section .stat-card p');
        if (cards.length >= 4) {
            cards[0].textContent = stats.users;
            cards[1].textContent = stats.jobs;
            cards[2].textContent = stats.educational_programs;
            cards[3].textContent = stats.incidents;
        }

    } catch (err) {
        console.error(err);
        if (err.message.includes("Are you admin?")) {
            alert("Access Denied: Admin privileges required.");
            window.location.href = './sign_in.html';
        }
    }
}

async function fetchPendingVerifications() {
    // Target the first table body in users section
    const container = document.querySelector('#users-section .stat-card:first-of-type table tbody');
    container.innerHTML = '<tr><td colspan="4">Loading...</td></tr>';

    try {
        const res = await fetch(`${API_BASE}/admin/pending-verifications`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        const recruiters = data.recruiters || [];
        const educators = data.educators || [];

        container.innerHTML = '';

        if (recruiters.length === 0 && educators.length === 0) {
            container.innerHTML = '<tr><td colspan="4">No pending verifications.</td></tr>';
            // Should probably fetch regular users list in second table if we had code for it, 
            // but for now focus on verifications.
            return;
        }

        recruiters.forEach(rec => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                        <td>${rec.org_name}</td>
                        <td>Recruiter/Hiring</td>
                        <td>${new Date(rec.created_at || Date.now()).toLocaleDateString()}</td>
                        <td>
                            <button class="btn-action-small" style="background-color: green;" onclick="verifyPartner('recruiter', ${rec.id})">Approve</button>
                        </td>
                    `;
            container.appendChild(tr);
        });

        educators.forEach(edu => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                        <td>${edu.org_name}</td>
                        <td>Education Partner</td>
                        <td>${new Date(edu.created_at || Date.now()).toLocaleDateString()}</td>
                        <td>
                            <button class="btn-action-small" style="background-color: green;" onclick="verifyPartner('educator', ${edu.id})">Approve</button>
                        </td>
                    `;
            container.appendChild(tr);
        });

    } catch (err) {
        console.error(err);
        container.innerHTML = '<tr><td colspan="4">Error loading data</td></tr>';
    }
}

async function verifyPartner(type, id) {
    if (!confirm(`Are you sure you want to verify this ${type}?`)) return;

    try {
        const res = await fetch(`${API_BASE}/admin/verify/${type}/${id}`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (res.ok) {
            alert("Partner verified successfully!");
            fetchPendingVerifications(); // refresh
        } else {
            alert("Failed to verify partner.");
        }
    } catch (err) {
        console.error(err);
        alert("Error verifying partner.");
    }
}

async function fetchIncidents() {
    // Find the container in content section or create a table if needed
    // The HTML has a placeholder for Child Protection Incidents
    const container = document.querySelector('#content-section .stat-card:nth-child(2)');
    if (!container) return;

    // Clear dummy content if we want to show a list
    try {
        const res = await fetch(`${API_BASE}/reports/`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const reports = await res.json();

        let html = `<h4>Child Protection Incidents</h4>
                            <p>Review and action incident reports.</p>`;

        if (reports.length === 0) {
            html += `<p>No reports found.</p>`;
        } else {
            html += `<table>
                                <thead>
                                    <tr>
                                        <th>Reporter</th>
                                        <th>Type</th>
                                        <th>Description</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>`;
            reports.forEach(r => {
                html += `<tr>
                                    <td>${r.reporter_name || 'Anonymous'}</td>
                                    <td>${r.incident_type}</td>
                                    <td>${r.description.substring(0, 50)}...</td>
                                    <td>${r.status}</td>
                                    <td><a href="./review_incident_report.html?id=${r.id}" class="btn-action-small">View</a></td>
                                 </tr>`;
            });
            html += `</tbody></table>`;
        }

        container.innerHTML = html;

    } catch (err) {
        console.error(err);
    }
}

async function fetchTracking() {
    // Job Table
    const jobTableBody = document.querySelector('#tracking-section .stat-card:first-of-type table tbody');
    jobTableBody.innerHTML = '<tr><td colspan="4">Loading...</td></tr>';

    try {
        const res = await fetch(`${API_BASE}/admin/activity/jobs`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const jobs = await res.json();

        if (jobs.length === 0) {
            jobTableBody.innerHTML = '<tr><td colspan="4">No active jobs found.</td></tr>';
        } else {
            jobTableBody.innerHTML = '';
            jobs.forEach(job => {
                jobTableBody.innerHTML += `
                            <tr>
                                <td>${job.title}</td>
                                <td>${job.org_name}</td>
                                <td>${job.applicant_count}</td>
                                <td><span style="color: green; font-weight: bold;">${job.status}</span></td>
                            </tr>
                        `;
            });
        }
    } catch (err) {
        console.error(err);
        jobTableBody.innerHTML = '<tr><td colspan="4">Error loading data</td></tr>';
    }

    // Enrollment Table
    const enrollTableBody = document.querySelector('#tracking-section .stat-card:nth-of-type(2) table tbody');
    enrollTableBody.innerHTML = '<tr><td colspan="4">Loading...</td></tr>';

    try {
        const res = await fetch(`${API_BASE}/admin/activity/enrollments`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const enrollments = await res.json();

        if (enrollments.length === 0) {
            enrollTableBody.innerHTML = '<tr><td colspan="4">No enrollments found.</td></tr>';
        } else {
            enrollTableBody.innerHTML = '';
            enrollments.forEach(enr => {
                let statusColor = 'orange';
                if (enr.status === 'enrolled' || enr.status === 'accepted') statusColor = 'green';
                if (enr.status === 'rejected') statusColor = 'red';

                enrollTableBody.innerHTML += `
                            <tr>
                                <td>${enr.child_name}</td>
                                <td>${enr.program_title}</td>
                                <td>${enr.org_name}</td>
                                <td><span style="color: ${statusColor}; font-weight: bold;">${enr.status}</span></td>
                            </tr>
                        `;
            });
        }
    } catch (err) {
        console.error(err);
        enrollTableBody.innerHTML = '<tr><td colspan="4">Error loading data</td></tr>';
    }
}

// Initialize view on load
document.addEventListener('DOMContentLoaded', () => {
    // Ensure the overview section is initially active
    const initialButton = document.querySelector('.sidebar button:first-child');
    if (initialButton) {
        showAdminSection('overview', initialButton);
    }
});
