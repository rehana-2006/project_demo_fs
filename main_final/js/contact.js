const API_BASE = 'http://127.0.0.1:8000';
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('contactForm');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = form.querySelector('button[type="submit"]');
        btn.disabled = true;
        btn.textContent = 'Sending...';

        const formData = new FormData(form);
        const payload = Object.fromEntries(formData.entries());

        try {
            const res = await fetch(`${API_BASE}/contact/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!res.ok) {
                const err = await res.json();
                let errMsg = 'Failed to send message';
                if (err.detail) {
                    if (typeof err.detail === 'string') {
                        errMsg = err.detail;
                    } else if (Array.isArray(err.detail)) {
                        errMsg = err.detail.map(e => `${e.loc[e.loc.length - 1]}: ${e.msg}`).join('\n');
                    } else {
                        errMsg = JSON.stringify(err.detail);
                    }
                }
                throw new Error(errMsg);
            }

            alert("Message sent successfully! We will get back to you soon.");
            form.reset();

        } catch (err) {
            console.error(err);
            alert("Error: " + err.message);
        } finally {
            btn.disabled = false;
            btn.textContent = 'Send Message';
        }
    });
});
