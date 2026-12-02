/**
 * Form Validation & Student Portal Submission Storage Module
 * Techno India University
 * Records student submissions to local Excel spreadsheet (student_portal_submissions.csv)
 */

document.addEventListener('DOMContentLoaded', () => {
  initAdmissionForm();
  initContactForm();
});

// Helper: Save submission to local storage and submit to backend Excel recording endpoint
async function persistStudentSubmission(payload) {
  // 1. Client-side LocalStorage cache
  try {
    const existing = JSON.parse(localStorage.getItem('tiu_portal_submissions') || '[]');
    existing.push(payload);
    localStorage.setItem('tiu_portal_submissions', JSON.stringify(existing));
  } catch (err) {
    console.warn('LocalStorage error:', err);
  }

  // 2. Transmit to server if running in local environment
  const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  let localSaved = false;
  if (isLocal) {
    try {
      const response = await fetch('/api/submit-portal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (response.status === 403) {
        const data = await response.json().catch(() => ({}));
        return { closed: true, message: data.message || 'Admissions are currently closed for new submissions.' };
      }
      if (response.ok) {
        localSaved = true;
        const data = await response.json();
        console.log('Submission recorded in device Excel file & live ledger:', data);
      }
    } catch (err) {
      console.info('Local server offline; proceeding with cloud webhook:', err);
    }
  }

  // 3. Google Apps Script Web App & Public Cloud Dispatch (skip duplicate Google Sheet post when server already forwarded)
  if (!localSaved) {
    try {
      const googleScriptUrl = localStorage.getItem('tiu_google_webhook_url') || 'https://script.google.com/macros/s/AKfycbzMbK0q5saMPhAwL79A216jVCk0FRy_8xU8uo0F51wH5qsr-bpWTttOhn4ylmpYB9Mf/exec';

      fetch(googleScriptUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).catch(err => console.warn('Google Script dispatch note:', err));

      const webhookBody = {
        ...payload,
        _subject: `🎓 [TIU Live Lead] ${payload.name || 'Candidate'} — ${payload.program || 'Inquiry'}`,
        _template: 'table',
        _captcha: 'false'
      };
      fetch('https://formsubmit.co/ajax/ujjwal316198@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(webhookBody)
      }).catch(() => {});
    } catch (e) {
      console.warn('Cloud webhook dispatch error:', e);
    }
  }

  // 4. Netlify Form submission capture (only when hosted on Netlify)
  if (window.location.hostname.endsWith('.netlify.app')) {
    try {
      const netlifyFormName = (payload.type && payload.type.includes('Contact')) ? 'contact-form' : 'admission-inquiry';
      const netlifyData = new URLSearchParams();
      netlifyData.append('form-name', netlifyFormName);
      Object.keys(payload).forEach(k => {
        netlifyData.append(k, payload[k]);
      });
      fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: netlifyData.toString()
      }).catch(() => {});
    } catch (e) {}
  }
}

// Export stored submissions as downloadable Excel spreadsheet (.xlsx or .csv)
function downloadSubmissionsAsExcel() {
  try {
    // Try server native XLSX endpoint first
    window.location.href = '/api/export-submissions-xlsx';
  } catch {
    // Fallback to client-side CSV download
    const existing = JSON.parse(localStorage.getItem('tiu_portal_submissions') || '[]');
    if (!existing.length) {
      alert('No student submissions recorded yet.');
      return;
    }
    const headers = ['Timestamp', 'Type', 'Reference ID', 'Name', 'Email', 'Phone', 'Program', 'City', 'Message'];
    const rows = existing.map(e => [
      `"${e.timestamp || ''}"`,
      `"${e.type || ''}"`,
      `"${e.refId || ''}"`,
      `"${e.name || ''}"`,
      `"${e.email || ''}"`,
      `"${e.phone || ''}"`,
      `"${e.program || ''}"`,
      `"${e.city || ''}"`,
      `"${(e.message || '').replace(/"/g, '""')}"`
    ]);
    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'student_portal_submissions.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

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

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    let isValid = true;

    const nameInput = document.getElementById('inquiry-name');
    const emailInput = document.getElementById('inquiry-email');
    const phoneInput = document.getElementById('inquiry-phone');
    const courseInput = document.getElementById('inquiry-course');
    const scholarshipInput = document.getElementById('inquiry-scholarship');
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
      const submissionData = {
        type: 'Admission Inquiry',
        refId: refId,
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        phone: cleanPhone,
        program: courseInput ? courseInput.options[courseInput.selectedIndex].text : '',
        scholarship: scholarshipInput && scholarshipInput.value ? scholarshipInput.value : 'General Admission',
        city: cityInput ? cityInput.value.trim() : '',
        message: scholarshipInput && scholarshipInput.value
          ? `Applicant requested counseling for ${courseInput ? courseInput.options[courseInput.selectedIndex].text : 'selected program'}. Scholarship Track: ${scholarshipInput.value}.`
          : 'Applicant requested admissions counseling and program curriculum details.',
        timestamp: new Date().toISOString()
      };

      // Store in device Excel file & LocalStorage
      const res = await persistStudentSubmission(submissionData);
      if (res && res.closed) {
        showSuccessModal({
          title: 'Admissions Currently Closed',
          message: `<div class="text-amber-800 font-semibold mb-2">${escapeHtml(res.message)}</div><p class="text-xs text-slate-500">For urgent inquiries, please contact our admissions office directly at <strong>+91 98300 12345</strong>.</p>`
        });
        return;
      }

      showSuccessModal({
        title: 'Application Inquiry Received!',
        message: `Thank you, <strong>${escapeHtml(nameInput.value.trim())}</strong>. Your reference ID is <strong class="text-blue-700 font-mono">${refId}</strong>. Details have been recorded in the admissions ledger. An admission counselor will contact you within 24 hours at <strong>${escapeHtml(emailInput.value.trim())}</strong>.`
      });

      form.reset();
    }
  });
}

function initContactForm() {
  const form = document.getElementById('general-contact-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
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
      const refId = 'TIU-CNT-' + Math.floor(100000 + Math.random() * 900000);
      const submissionData = {
        type: 'General Contact / Inquiry',
        refId: refId,
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        phone: '',
        program: '',
        city: '',
        message: `[Subject: ${subjectInput.value.trim()}] ${messageInput.value.trim()}`,
        timestamp: new Date().toISOString()
      };

      // Store in device Excel file & LocalStorage
      const res = await persistStudentSubmission(submissionData);
      if (res && res.closed) {
        showSuccessModal({
          title: 'Admissions Currently Closed',
          message: `<div class="text-amber-800 font-semibold mb-2">${escapeHtml(res.message)}</div><p class="text-xs text-slate-500">For urgent inquiries, please contact our admissions office directly at <strong>+91 98300 12345</strong>.</p>`
        });
        return;
      }

      showSuccessModal({
        title: 'Message Sent Successfully!',
        message: `Thank you, <strong>${escapeHtml(nameInput.value.trim())}</strong>. Your message reference is <strong class="text-blue-700 font-mono">${refId}</strong>. Our university representative will get back to you shortly at <strong>${escapeHtml(emailInput.value.trim())}</strong>.`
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
      <div class="bg-white rounded-2xl max-w-md w-full p-6 text-center shadow-2xl transform scale-100 border border-slate-200">
        <div class="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl shadow-inner">
          <i class="fa-solid fa-check"></i>
        </div>
        <h3 id="modal-title" class="text-2xl font-bold text-slate-900 mb-2"></h3>
        <p id="modal-message" class="text-sm text-slate-600 leading-relaxed mb-6"></p>
        <div class="space-y-2">
          <button id="modal-close-btn" class="w-full py-3 rounded-xl font-bold text-white btn-tiu-red transition-all shadow-md">
            Close
          </button>
        </div>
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
  return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
