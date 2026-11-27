/**
 * Form Validation Module for Admissions & Contact Inquiry
 * Techno India University
 */

document.addEventListener('DOMContentLoaded', () => {
  initAdmissionForm();
  initContactForm();
});

function initAdmissionForm() {
  const form = document.getElementById('admission-inquiry-form');
  if (!form) return;

  // Auto-populate program if query param present
  const urlParams = new URLSearchParams(window.location.search);
  const progParam = urlParams.get('program');
  const courseSelect = document.getElementById('inquiry-course');
  if (progParam && courseSelect) {
    const cleanParam = progParam.toLowerCase().replace(/[^a-z0-9]/g, '');
    for (let opt of courseSelect.options) {
      const cleanOpt = (opt.value + ' ' + opt.text).toLowerCase().replace(/[^a-z0-9]/g, '');
      if (cleanOpt.includes(cleanParam) || cleanParam.includes(cleanOpt.slice(0, 10))) {
        opt.selected = true;
        break;
      }
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let isValid = true;

    const nameInput = document.getElementById('inquiry-name');
    const emailInput = document.getElementById('inquiry-email');
    const phoneInput = document.getElementById('inquiry-phone');
    const courseInput = document.getElementById('inquiry-course');
    const cityInput = document.getElementById('inquiry-city');

    clearErrors(form);

    // Validate Name
    if (!nameInput.value.trim() || nameInput.value.trim().length < 3) {
      showError(nameInput, 'Please enter your full name (at least 3 characters)');
      isValid = false;
    }

    // Validate Email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailInput.value.trim() || !emailRegex.test(emailInput.value.trim())) {
      showError(emailInput, 'Please enter a valid email address');
      isValid = false;
    }

    // Validate Phone (10 digits Indian format)
    const phoneRegex = /^[6-9]\d{9}$/;
    const cleanPhone = phoneInput.value.trim().replace(/^(\+91|0)/, '').replace(/[\s-]/g, '');
    if (!cleanPhone || !phoneRegex.test(cleanPhone)) {
      showError(phoneInput, 'Please enter a valid 10-digit mobile number');
      isValid = false;
    }

    // Validate Course
    if (courseInput && !courseInput.value) {
      showError(courseInput, 'Please select your preferred academic program');
      isValid = false;
    }

    if (isValid) {
      const refId = 'TIU-' + Math.floor(100000 + Math.random() * 900000);
      showSuccessModal({
        title: 'Application Inquiry Received!',
        message: `Thank you, <strong>${escapeHtml(nameInput.value.trim())}</strong>. Your reference ID is <strong class="text-blue-700">${refId}</strong>. An admission counselor will contact you within 24 hours at <strong>${escapeHtml(emailInput.value.trim())}</strong>.`
      });
      form.reset();
    }
  });
}

function initContactForm() {
  const form = document.getElementById('general-contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let isValid = true;

    const nameInput = document.getElementById('contact-name');
    const emailInput = document.getElementById('contact-email');
    const subjectInput = document.getElementById('contact-subject');
    const messageInput = document.getElementById('contact-message');

    clearErrors(form);

    if (!nameInput.value.trim()) {
      showError(nameInput, 'Name is required');
      isValid = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailInput.value.trim() || !emailRegex.test(emailInput.value.trim())) {
      showError(emailInput, 'Valid email is required');
      isValid = false;
    }

    if (!subjectInput.value.trim()) {
      showError(subjectInput, 'Subject is required');
      isValid = false;
    }

    if (!messageInput.value.trim() || messageInput.value.trim().length < 10) {
      showError(messageInput, 'Message must be at least 10 characters');
      isValid = false;
    }

    if (isValid) {
      showSuccessModal({
        title: 'Message Sent Successfully!',
        message: `Thank you for contacting Techno India University. Our representative will get back to you shortly.`
      });
      form.reset();
    }
  });
}

function showError(input, msg) {
  input.classList.add('border-rose-500', 'bg-rose-50/50');
  const errorEl = document.createElement('p');
  errorEl.className = 'text-xs text-rose-600 mt-1 font-semibold field-error';
  errorEl.textContent = msg;
  input.parentNode.appendChild(errorEl);
}

function clearErrors(form) {
  form.querySelectorAll('.field-error').forEach(el => el.remove());
  form.querySelectorAll('input, select, textarea').forEach(el => {
    el.classList.remove('border-rose-500', 'bg-rose-50/50');
  });
}

function showSuccessModal({ title, message }) {
  let modal = document.getElementById('form-success-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'form-success-modal';
    modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-all';
    modal.innerHTML = `
      <div class="bg-white rounded-2xl max-w-md w-full p-6 text-center shadow-2xl transform scale-100">
        <div class="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
          <i class="fa-solid fa-check"></i>
        </div>
        <h3 id="modal-title" class="text-2xl font-bold text-slate-900 mb-2"></h3>
        <p id="modal-message" class="text-sm text-slate-600 leading-relaxed mb-6"></p>
        <button id="modal-close-btn" class="w-full py-3 rounded-xl font-bold text-white bg-blue-700 hover:bg-blue-800 transition-all shadow-md">
          Close
        </button>
      </div>
    `;
    document.body.appendChild(modal);

    modal.querySelector('#modal-close-btn').addEventListener('click', () => {
      modal.classList.add('hidden');
    });
  }

  modal.querySelector('#modal-title').textContent = title;
  modal.querySelector('#modal-message').innerHTML = message;
  modal.classList.remove('hidden');
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
