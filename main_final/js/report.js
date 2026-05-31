const API_BASE = 'http://127.0.0.1:8000';
const form = document.getElementById('incidentReportForm');
const submitBtn = document.getElementById('submitBtn');

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';

    const formData = new FormData(form);
    const isAnonymous = document.getElementById('anonymous').checked;

    // Handle date properly - send null if empty string
    const dateVal = formData.get('date');
    const payload = {
        incident_type: formData.get('incident_type'),
        description: formData.get('description'),
        location: formData.get('location'),
        city: formData.get('city'),
        state: formData.get('state'),
        date: dateVal ? dateVal : undefined,
        urgency: formData.get('urgency'),
        is_anonymous: isAnonymous ? "true" : "false",
        reporter_name: isAnonymous ? "Anonymous" : (formData.get('reporter_name') || null),
        reporter_contact: isAnonymous ? null : (formData.get('reporter_contact') || null)
    };

    try {
        const response = await fetch(`${API_BASE}/reports/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const err = await response.json();
            let errMsg = 'Failed to submit report';
            if (err.detail) {
                if (typeof err.detail === 'string') {
                    errMsg = err.detail;
                } else if (Array.isArray(err.detail)) {
                    // Handle Pydantic validation errors
                    errMsg = err.detail.map(e => `${e.loc[e.loc.length - 1]}: ${e.msg}`).join('\n');
                } else {
                    errMsg = JSON.stringify(err.detail);
                }
            }
            throw new Error(errMsg);
        }

        alert('Report Submitted Successfully! Reference ID: ' + (await response.json()).id);
        window.location.href = '../index.html';

    } catch (error) {
        // More descriptive error
        console.error(error);
        alert('Error: ' + error.message);
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit Report';
    }
});
