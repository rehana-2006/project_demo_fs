const API_BASE = 'http://127.0.0.1:8000';
const token = localStorage.getItem('token');
if (!token) window.location.href = './sign_in.html';

// Get ID from URL
const urlParams = new URLSearchParams(window.location.search);
const reportId = urlParams.get('id');

if (!reportId) {
    document.getElementById('report-content').innerHTML = '<p style="color:red">No report ID specified.</p>';
} else {
    fetchReportDetails();
}

async function fetchReportDetails() {
    try {
        const res = await fetch(`${API_BASE}/reports/${reportId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) throw new Error("Failed to fetch report");

        const report = await res.json();
        renderReport(report);
        document.getElementById('action-section').classList.remove('hidden');

    } catch (err) {
        console.error(err);
        document.getElementById('report-content').innerHTML = '<p style="color:red">Error fetching report details.</p>';
    }
}

function renderReport(r) {
    const container = document.getElementById('report-content');
    container.innerHTML = `
                <h3>Report Details: #${r.id}</h3>
                
                <div class="detail-row">
                    <strong>Reported By:</strong>
                    <span>${r.reporter_name || 'Anonymous'} (ID: ${r.reporter_contact || 'N/A'})</span>
                </div>
                <div class="detail-row">
                    <strong>Type:</strong>
                    <span>${r.incident_type}</span>
                </div>
                <div class="detail-row">
                    <strong>Status:</strong>
                    <span style="color: #dc3545; font-weight: bold;">${r.status}</span>
                </div>
                
                <hr style="margin: 15px 0;">
                
                <div style="margin-top: 20px;">
                    <strong>Detailed Description of Incident:</strong>
                    <p style="background-color: white; padding: 10px; border: 1px solid #ddd; border-radius: 4px;">
                        ${r.description}
                    </p>
                </div>
            `;
}

async function updateReportStatus(newStatus) {
    if (!confirm(`Are you sure you want to mark this report as ${newStatus}?`)) return;

    try {
        // We send status as query param for simplicity given current backend setup
        const res = await fetch(`${API_BASE}/reports/${reportId}?status=${newStatus}`, {
            method: 'PUT',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (res.ok) {
            alert(`Report marked as ${newStatus}`);
            window.location.reload();
        } else {
            alert('Failed to update status');
        }
    } catch (err) {
        alert('Error updating status');
    }
}
