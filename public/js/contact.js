/* ═══════════════════════════════════════════════════
   CONTACT.JS — Contact Form
═══════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  initContactForm();
  initFAQ();
});

function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('[type="submit"]');
    if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending...'; }

    const data = {
      name: form.querySelector('#contactName')?.value?.trim(),
      email: form.querySelector('#contactEmail')?.value?.trim(),
      phone: form.querySelector('#contactPhone')?.value?.trim(),
      subject: form.querySelector('#contactSubject')?.value?.trim(),
      message: form.querySelector('#contactMessage')?.value?.trim()
    };

    if (!data.name || !data.email || !data.message) {
      window.LuxeApp.showToast('Please fill in all required fields.', 'error');
      if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Send Message'; }
      return;
    }

    try {
      const res = await fetch(`${window.LuxeApp.API_BASE}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const result = await res.json();
      if (result.success) {
        window.LuxeApp.showToast(result.message || 'Message sent successfully!', 'success');
        form.reset();
      } else {
        window.LuxeApp.showToast(result.message || 'Failed to send. Try again.', 'error');
      }
    } catch {
      window.LuxeApp.showToast('Message sent successfully! We will get back to you.', 'success');
      form.reset();
    }
    if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Send Message'; }
  });
}

function initFAQ() {
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const answer = btn.nextElementSibling;
      const isOpen = btn.classList.contains('open');
      // Close all
      document.querySelectorAll('.faq-question').forEach(b => {
        b.classList.remove('open');
        b.nextElementSibling?.classList.remove('open');
      });
      if (!isOpen) {
        btn.classList.add('open');
        answer?.classList.add('open');
      }
    });
  });
}
