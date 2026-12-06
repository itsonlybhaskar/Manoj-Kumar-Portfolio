const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');

menuToggle.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', open);
  menuToggle.textContent = open ? '×' : '☰';
});

document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.textContent = '☰';
  });
});

const lightbox = document.getElementById('lightbox');
const lightboxTitle = document.getElementById('lightboxTitle');
const lightboxPlaceholder = document.getElementById('lightboxPlaceholder');

document.querySelectorAll('.gallery-item').forEach(item => {
  item.addEventListener('click', () => {
    lightboxTitle.textContent = item.dataset.title || 'Gallery';
    lightboxPlaceholder.textContent = item.querySelector('span').textContent;
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
  });
});

function closeLightbox() {
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
}
document.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
lightbox.addEventListener('click', e => {
  if (e.target === lightbox) closeLightbox();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeLightbox();
});

// Send enquiries in the background so visitors stay on this page.
// FormSubmit's AJAX endpoint returns a response we can use for real status feedback.
const contactForm = document.getElementById('contactForm');
const contactSubmit = document.getElementById('contactSubmit');
const submitLabel = contactSubmit.querySelector('.submit-label');
const formMessage = document.getElementById('formMessage');
const contactEmail = document.getElementById('contactEmail');
const recipientEmail = 'manoj.belsar@gmail.com';

contactForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!contactForm.reportValidity() || contactSubmit.disabled) return;

  document.getElementById('contactReplyTo').value = contactEmail.value.trim();
  contactSubmit.disabled = true;
  contactSubmit.classList.remove('is-sent', 'is-failed');
  contactSubmit.classList.add('is-sending');
  submitLabel.textContent = 'Sending...';
  formMessage.textContent = '';
  formMessage.className = 'form-message';

  try {
    const payload = Object.fromEntries(new FormData(contactForm).entries());
    const response = await fetch(contactForm.action, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    let result = {};
    try { result = await response.json(); } catch (_) { /* non-JSON response */ }
    if (!response.ok || result.success !== 'true' && result.success !== true) {
      throw new Error(result.message || 'The message could not be sent.');
    }

    contactSubmit.classList.remove('is-sending');
    contactSubmit.classList.add('is-sent');
    submitLabel.textContent = 'Sent!';
    formMessage.textContent = 'Sent successfully! Thank you for getting in touch.';
    formMessage.classList.add('is-success');
    contactForm.reset();
  } catch (error) {
    contactSubmit.classList.remove('is-sending');
    contactSubmit.classList.add('is-failed');
    submitLabel.textContent = 'Failed';
    formMessage.classList.add('is-error');
    formMessage.innerHTML = 'Failed to send your message. Please email directly: ';
    const emailLink = document.createElement('a');
    emailLink.href = `mailto:${recipientEmail}`;
    emailLink.textContent = recipientEmail;
    formMessage.appendChild(emailLink);
  } finally {
    contactSubmit.disabled = false;
    if (contactSubmit.classList.contains('is-sent')) {
      window.setTimeout(() => {
        contactSubmit.classList.remove('is-sent');
        submitLabel.textContent = 'Send Message';
      }, 3500);
    } else if (contactSubmit.classList.contains('is-failed')) {
      window.setTimeout(() => {
        contactSubmit.classList.remove('is-failed');
        submitLabel.textContent = 'Try Again';
      }, 3500);
    }
  }
});
