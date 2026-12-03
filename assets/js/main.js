/**
 * Global JavaScript for Techno India University Website
 * Handles Mobile Menu, Sticky Navigation, and Number Counter Animations
 */

const DEFAULT_GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzMbK0q5saMPhAwL79A216jVCk0FRy_8xU8uo0F51wH5qsr-bpWTttOhn4ylmpYB9Mf/exec';

// Shared helper for floating widget leads (respects closed lock on local & static hosts, avoids duplicates)
async function submitWidgetLead(payload, emailSubject) {
  const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  let localSaved = false;

  if (isLocal) {
    try {
      const res = await fetch('/api/submit-portal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.status === 403) {
        const data = await res.json().catch(() => ({}));
        return { closed: true, message: data.message || 'Admissions and inquiries are currently closed.' };
      }
      if (res.ok) localSaved = true;
    } catch {}
  } else {
    try {
      const cfgRes = await fetch('portal_config.json', { cache: 'no-store' });
      if (cfgRes.ok) {
        const cfg = await cfgRes.json();
        if (cfg.accepting_submissions === false) {
          return { closed: true, message: cfg.closed_message || 'Admissions and inquiries are currently closed.' };
        }
      }
    } catch {}
  }

  // Persist to localStorage cache so client CSV export & static admin ledger can display widget leads
  try {
    const existing = JSON.parse(localStorage.getItem('tiu_portal_submissions') || '[]');
    existing.push(payload);
    localStorage.setItem('tiu_portal_submissions', JSON.stringify(existing));
  } catch {}

  if (!localSaved) {
    const googleScript = localStorage.getItem('tiu_google_webhook_url') || DEFAULT_GOOGLE_SCRIPT_URL;
    fetch(googleScript, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).catch(() => {});

    fetch('https://formsubmit.co/ajax/ujjwal316198@gmail.com', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        ...payload,
        _subject: emailSubject,
        _template: 'table',
        _captcha: 'false'
      })
    }).catch(() => {});
  }
  return { closed: false };
}

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initStickyHeader();
  initStatsCounters();
  initNotificationTicker();
  initWhatsAppWidget();
  initCallWidget();
  initHomeHeroButtonReveal();
  init3DEffects();
});

// Mobile Navigation Drawer
function initMobileMenu() {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const closeBtn = document.getElementById('mobile-menu-close');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const backdrop = document.getElementById('mobile-drawer-backdrop');

  if (!menuBtn || !mobileDrawer) return;

  function openMenu() {
    mobileDrawer.classList.remove('translate-x-full');
    if (backdrop) backdrop.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
  }

  function closeMenu() {
    mobileDrawer.classList.add('translate-x-full');
    if (backdrop) backdrop.classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
  }

  menuBtn.addEventListener('click', openMenu);
  if (closeBtn) closeBtn.addEventListener('click', closeMenu);
  if (backdrop) backdrop.addEventListener('click', closeMenu);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !mobileDrawer.classList.contains('translate-x-full')) {
      closeMenu();
    }
  });
}

// Sticky Header with Dynamic Glassmorphism
function initStickyHeader() {
  const header = document.getElementById('main-header');
  if (!header) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      header.classList.add('shadow-lg', 'bg-white/95', 'backdrop-blur-md');
      header.classList.remove('bg-white');
    } else {
      header.classList.remove('shadow-lg', 'bg-white/95', 'backdrop-blur-md');
      header.classList.add('bg-white');
    }
  });
}

// Animated Number Counters
function initStatsCounters() {
  const counters = document.querySelectorAll('.stat-counter');
  if (!counters.length) return;

  let hasAnimated = false;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !hasAnimated) {
        hasAnimated = true;
        counters.forEach(counter => {
          const rawTarget = counter.getAttribute('data-target') || '0';
          const target = parseInt(rawTarget.replace(/[^0-9]/g, ''), 10) || 0;
          if (target <= 0) return;
          const duration = 2000;
          const stepTime = 20;
          const steps = duration / stepTime;
          const increment = Math.max(1, target / steps);
          let current = 0;

          const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
              counter.textContent = target.toLocaleString();
              clearInterval(timer);
            } else {
              counter.textContent = Math.floor(current).toLocaleString();
            }
          }, stepTime);
        });
      }
    });
  }, { threshold: 0.3 });

  const statsSection = document.getElementById('stats-section');
  if (statsSection) {
    observer.observe(statsSection);
  }
}

// Notification Bar Dismissal
function initNotificationTicker() {
  const dismissBtn = document.getElementById('dismiss-topbar');
  const topBar = document.getElementById('top-announcement-bar');

  if (dismissBtn && topBar) {
    dismissBtn.addEventListener('click', () => {
      topBar.style.display = 'none';
    });
  }
}

// WhatsApp Floating Badge & Automated Pop-Up Window
function initWhatsAppWidget() {
  const isHomeHero = Boolean(document.querySelector('.hero-slide'));
  const container = document.createElement('div');
  container.id = 'whatsapp-widget-container';
  container.className = `fixed bottom-6 right-6 z-50 flex flex-col items-end font-sans transition-all duration-700 ease-out ${
    isHomeHero ? 'translate-x-24 opacity-0 pointer-events-none' : ''
  }`;

  container.innerHTML = `
    <!-- WhatsApp Pop-up Chat Window -->
    <div id="whatsapp-popup" class="hidden mb-4 w-80 sm:w-96 max-w-[calc(100vw-2rem)] bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden transform transition-all duration-300 ease-out origin-bottom-right scale-95 opacity-0">
      
      <!-- Chat Header -->
      <div class="bg-[#075E54] text-white p-4 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="relative">
            <div class="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-bold text-white text-base border-2 border-white/50">
              <i class="fa-solid fa-graduation-cap"></i>
            </div>
            <span class="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 border-2 border-[#075E54] rounded-full"></span>
          </div>
          <div>
            <h4 class="font-bold text-sm leading-tight">TIU Admissions Desk</h4>
            <p class="text-[11px] text-emerald-200">Online • Replies within minutes</p>
          </div>
        </div>
        <button id="whatsapp-popup-close" class="text-white/80 hover:text-white p-1.5 rounded-full hover:bg-white/10 transition-colors" aria-label="Close WhatsApp chat popup">
          <i class="fa-solid fa-xmark text-lg"></i>
        </button>
      </div>

      <!-- Chat Body -->
      <div class="p-4 bg-[#ECE5DD] max-h-72 overflow-y-auto space-y-3 text-xs leading-relaxed">
        <div class="bg-white p-3.5 rounded-2xl rounded-tl-sm shadow-sm text-slate-800 max-w-[90%] relative">
          <p class="font-bold text-[#075E54] text-[11px] mb-1">Techno India University Counselor</p>
          <p>👋 Hello! Welcome to Techno India University.</p>
          <p class="mt-1.5">Are you looking for admissions guidance for <strong>2026-27</strong>, course eligibility, or fee details?</p>
          <p class="mt-1.5 font-medium text-slate-600">Chat with our counseling officer directly on WhatsApp!</p>
          <span class="block text-[10px] text-slate-400 text-right mt-1.5">Just now <i class="fa-solid fa-check-double text-blue-500 text-[9px] ml-0.5"></i></span>
        </div>
      </div>

      <!-- Chat Footer / Quick Action -->
      <div class="p-3 bg-white border-t border-slate-100 space-y-2">
        <form id="whatsapp-quick-form" class="flex items-center gap-2">
          <input type="text" id="whatsapp-input-msg" placeholder="Type a message..." class="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-full focus:outline-none focus:ring-2 focus:ring-[#25D366] bg-slate-50">
          <button type="submit" class="w-8 h-8 rounded-full bg-[#25D366] hover:bg-[#20ba59] text-white flex items-center justify-center shrink-0 shadow transition-transform hover:scale-105" title="Send WhatsApp Message">
            <i class="fa-solid fa-paper-plane text-xs"></i>
          </button>
        </form>

        <a id="whatsapp-direct-btn" href="https://wa.me/919876543210?text=Hello%2C%20I%20am%20interested%20in%20Techno%20India%20University%20admissions." target="_blank" rel="noopener noreferrer" class="flex items-center justify-center gap-2 w-full py-2 rounded-xl text-xs font-bold text-white bg-[#25D366] hover:bg-[#20ba59] transition-all shadow-md">
          <i class="fa-brands fa-whatsapp text-sm"></i>
          <span>Start WhatsApp Chat</span>
        </a>
      </div>

    </div>

    <!-- Floating WhatsApp Badge -->
    <div class="relative group">
      <!-- Tooltip -->
      <span class="absolute right-full mr-3 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-800 bg-white shadow-xl border border-slate-100 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none hidden sm:block">
        💬 Chat on WhatsApp
      </span>

      <!-- Button -->
      <button id="whatsapp-badge-btn" class="relative z-10 w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#20ba59] text-white shadow-2xl flex items-center justify-center text-3xl transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 focus:outline-none focus:ring-4 focus:ring-emerald-300" aria-label="Open WhatsApp admission chat">
        <i class="fa-brands fa-whatsapp"></i>
      </button>

      <!-- Badge Notification Counter (in front of button) -->
      <span id="whatsapp-badge-count" class="absolute -top-1 -right-1 z-20 pointer-events-none w-5 h-5 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-md ring-2 ring-white">
        1
      </span>
    </div>
  `;

  document.body.appendChild(container);

  const popup = document.getElementById('whatsapp-popup');
  const badgeBtn = document.getElementById('whatsapp-badge-btn');
  const closeBtn = document.getElementById('whatsapp-popup-close');
  const quickForm = document.getElementById('whatsapp-quick-form');
  const inputMsg = document.getElementById('whatsapp-input-msg');
  const badgeCount = document.getElementById('whatsapp-badge-count');

  function openPopup() {
    const helplineModal = document.getElementById('helpline-modal');
    if (helplineModal && !helplineModal.classList.contains('hidden')) {
      helplineModal.classList.remove('scale-100', 'opacity-100');
      helplineModal.classList.add('scale-95', 'opacity-0', 'hidden');
    }
    popup.classList.remove('hidden');
    requestAnimationFrame(() => {
      popup.classList.remove('scale-95', 'opacity-0');
      popup.classList.add('scale-100', 'opacity-100');
    });
    if (badgeCount) badgeCount.classList.add('hidden');
  }

  function closePopup() {
    popup.classList.remove('scale-100', 'opacity-100');
    popup.classList.add('scale-95', 'opacity-0');
    setTimeout(() => {
      popup.classList.add('hidden');
    }, 200);
    sessionStorage.setItem('tiu_whatsapp_dismissed', 'true');
  }

  function togglePopup() {
    if (popup.classList.contains('hidden')) {
      openPopup();
    } else {
      closePopup();
    }
  }

  badgeBtn.addEventListener('click', togglePopup);
  closeBtn.addEventListener('click', closePopup);

  quickForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = (inputMsg.value || '').trim() || 'Hello, I have an admission inquiry regarding Techno India University.';

    const res = await submitWidgetLead({
      type: 'WhatsApp Chat Inquiry',
      refId: 'TIU-WA-' + Math.floor(100000 + Math.random() * 900000),
      phone: '',
      name: 'WhatsApp Candidate',
      message: text,
      timestamp: new Date().toISOString()
    }, '💬 [TIU WhatsApp Inquiry] Prospective Candidate');

    if (res.closed) {
      alert(res.message);
      return;
    }

    const encoded = encodeURIComponent(text);
    window.open(`https://wa.me/919876543210?text=${encoded}`, '_blank', 'noopener,noreferrer');
    inputMsg.value = '';
    closePopup();
  });
}

// Floating Phone Helpline Calling Widget & Modal (Positioned above WhatsApp on Right Bottom)
function initCallWidget() {
  const isHomeHero = Boolean(document.querySelector('.hero-slide'));
  const container = document.createElement('div');
  container.id = 'call-widget-container';
  container.className = `fixed bottom-24 right-6 z-40 flex flex-col items-end font-sans transition-all duration-700 ease-out ${
    isHomeHero ? 'translate-x-24 opacity-0 pointer-events-none' : ''
  }`;

  container.innerHTML = `
    <!-- Helpline Calling Modal / Dialog -->
    <div id="helpline-modal" class="hidden mb-4 w-80 sm:w-96 max-w-[calc(100vw-2rem)] bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden transform transition-all duration-300 ease-out origin-bottom-right scale-95 opacity-0">
      
      <!-- Modal Header -->
      <div class="bg-gradient-to-r from-blue-800 to-[#0A2540] text-white p-4 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white text-lg border-2 border-white/40">
            <i class="fa-solid fa-headset"></i>
          </div>
          <div>
            <h4 class="font-bold text-sm leading-tight">University Helpline Desk</h4>
            <p class="text-[11px] text-blue-200">Mon - Sat: 9:00 AM - 7:00 PM IST</p>
          </div>
        </div>
        <button id="helpline-modal-close" class="text-white/80 hover:text-white p-1.5 rounded-full hover:bg-white/10 transition-colors" aria-label="Close helpline window">
          <i class="fa-solid fa-xmark text-lg"></i>
        </button>
      </div>

      <!-- Helpline Directory List -->
      <div class="p-4 bg-slate-50 max-h-80 overflow-y-auto space-y-3">
        
        <!-- Toll-Free Admissions -->
        <div class="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between gap-3 hover:border-blue-300 transition-colors">
          <div>
            <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-blue-100 text-blue-800">Toll Free</span>
            <h5 class="font-bold text-slate-900 text-xs mt-1">Admissions & Counseling</h5>
            <p class="text-xs text-blue-700 font-extrabold mt-0.5">1800-102-030</p>
          </div>
          <a href="tel:1800102030" class="px-3.5 py-2 rounded-lg text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 shadow flex items-center gap-1.5 shrink-0 transition-transform active:scale-95">
            <i class="fa-solid fa-phone text-[10px]"></i> Call
          </a>
        </div>

        <!-- Campus Admissions Mobile -->
        <div class="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between gap-3 hover:border-blue-300 transition-colors">
          <div>
            <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800">Direct Mobile</span>
            <h5 class="font-bold text-slate-900 text-xs mt-1">Admissions Cell Desk</h5>
            <p class="text-xs text-slate-700 font-extrabold mt-0.5">+91 98765 43210</p>
          </div>
          <a href="tel:+919876543210" class="px-3.5 py-2 rounded-lg text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow flex items-center gap-1.5 shrink-0 transition-transform active:scale-95">
            <i class="fa-solid fa-phone text-[10px]"></i> Call
          </a>
        </div>

        <!-- Registrar & Examination -->
        <div class="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between gap-3 hover:border-blue-300 transition-colors">
          <div>
            <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-purple-100 text-purple-800">Campus Office</span>
            <h5 class="font-bold text-slate-900 text-xs mt-1">Registrar & Examinations</h5>
            <p class="text-xs text-slate-700 font-extrabold mt-0.5">+91 33 2357 5683</p>
          </div>
          <a href="tel:+913323575683" class="px-3.5 py-2 rounded-lg text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 shadow-sm flex items-center gap-1.5 shrink-0 transition-transform active:scale-95">
            <i class="fa-solid fa-phone text-[10px]"></i> Call
          </a>
        </div>

        <!-- Anti-Ragging Emergency -->
        <div class="bg-rose-50/60 p-3.5 rounded-xl border border-rose-200 shadow-sm flex items-center justify-between gap-3">
          <div>
            <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-rose-100 text-rose-800">24x7 Emergency</span>
            <h5 class="font-bold text-slate-900 text-xs mt-1">Anti-Ragging Helpline</h5>
            <p class="text-xs text-rose-700 font-extrabold mt-0.5">1800-180-5522</p>
          </div>
          <a href="tel:18001805522" class="px-3.5 py-2 rounded-lg text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 shadow flex items-center gap-1.5 shrink-0 transition-transform active:scale-95">
            <i class="fa-solid fa-phone text-[10px]"></i> Call
          </a>
        </div>

      </div>

      <!-- Quick Request a Callback Form -->
      <div class="p-3.5 bg-white border-t border-slate-200">
        <p class="text-[11px] font-bold text-slate-700 uppercase mb-1.5">Request a Quick Callback</p>
        <form id="helpline-callback-form" class="flex items-center gap-2">
          <input type="tel" id="callback-phone" placeholder="Enter 10-digit mobile" class="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 bg-slate-50">
          <button type="submit" class="px-3 py-2 rounded-lg text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 shrink-0 shadow">
            Request
          </button>
        </form>
        <p id="callback-msg" class="text-[11px] text-emerald-600 font-semibold mt-1 hidden">
          ✓ Callback requested! Counselor will call you shortly.
        </p>
      </div>

    </div>

    <!-- Floating Phone Helpline Badge -->
    <div class="relative group">
      <!-- Tooltip -->
      <span class="absolute right-full mr-3 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-800 bg-white shadow-xl border border-slate-100 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none hidden sm:block">
        📞 University Helplines
      </span>

      <!-- Floating Button (Stable, Non-Flickering) -->
      <button id="helpline-badge-btn" class="w-14 h-14 rounded-full bg-blue-700 hover:bg-blue-800 text-white shadow-2xl flex items-center justify-center text-2xl transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 focus:outline-none focus:ring-4 focus:ring-blue-300 relative" aria-label="Open University Helpline modal">
        <i class="fa-solid fa-phone"></i>
      </button>
    </div>
  `;

  document.body.appendChild(container);

  const modal = document.getElementById('helpline-modal');
  const badgeBtn = document.getElementById('helpline-badge-btn');
  const closeBtn = document.getElementById('helpline-modal-close');
  const callbackForm = document.getElementById('helpline-callback-form');
  const callbackPhone = document.getElementById('callback-phone');
  const callbackMsg = document.getElementById('callback-msg');

  function openModal() {
    const whatsappPopup = document.getElementById('whatsapp-popup');
    if (whatsappPopup && !whatsappPopup.classList.contains('hidden')) {
      whatsappPopup.classList.remove('scale-100', 'opacity-100');
      whatsappPopup.classList.add('scale-95', 'opacity-0', 'hidden');
    }
    modal.classList.remove('hidden');
    requestAnimationFrame(() => {
      modal.classList.remove('scale-95', 'opacity-0');
      modal.classList.add('scale-100', 'opacity-100');
    });
  }

  function closeModal() {
    modal.classList.remove('scale-100', 'opacity-100');
    modal.classList.add('scale-95', 'opacity-0');
    setTimeout(() => {
      modal.classList.add('hidden');
    }, 200);
  }

  badgeBtn.addEventListener('click', () => {
    if (modal.classList.contains('hidden')) {
      openModal();
    } else {
      closeModal();
    }
  });

  closeBtn.addEventListener('click', closeModal);

  callbackForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const phone = (callbackPhone.value || '').trim().replace(/[\s()-]/g, '').replace(/^(?:\+?91(?=\d{10}$)|0)/, '');
    const phoneRegex = /^[6-9]\d{9}$/;
    if (!phoneRegex.test(phone)) {
      callbackPhone.classList.add('border-rose-500');
      return;
    }
    callbackPhone.classList.remove('border-rose-500');

    const callbackPayload = {
      type: 'Helpline Callback Request',
      refId: 'TIU-CALL-' + Math.floor(100000 + Math.random() * 900000),
      phone: phone,
      name: 'Prospective Candidate',
      message: 'Requested urgent phone callback from admissions counselor.',
      timestamp: new Date().toISOString()
    };

    const res = await submitWidgetLead(callbackPayload, `📞 [TIU Helpline Callback] Candidate: ${phone}`);
    if (res.closed) {
      callbackMsg.textContent = res.message;
      callbackMsg.className = 'text-[11px] text-rose-600 font-semibold mt-1';
      callbackMsg.classList.remove('hidden');
      return;
    }

    callbackMsg.textContent = '✓ Callback requested! Counselor will call you shortly.';
    callbackMsg.className = 'text-[11px] text-emerald-600 font-semibold mt-1';
    callbackMsg.classList.remove('hidden');
    callbackPhone.value = '';
    setTimeout(() => {
      callbackMsg.classList.add('hidden');
      closeModal();
    }, 2500);
  });
}

// Reveal hero action buttons & floating corner controls cleanly after 7 seconds on the home slide
function initHomeHeroButtonReveal() {
  if (!document.querySelector('.hero-slide')) return;

  setTimeout(() => {
    const dock = document.getElementById('hero-action-dock');
    if (dock) {
      dock.classList.remove('translate-y-10', 'opacity-0', 'pointer-events-none');
      dock.classList.add('translate-y-0', 'opacity-100', 'pointer-events-auto');
    }

    ['call-widget-container', 'whatsapp-widget-container'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.classList.remove('translate-x-24', 'opacity-0', 'pointer-events-none');
        el.classList.add('translate-x-0', 'opacity-100', 'pointer-events-auto');
      }
    });
  }, 7000);
}

// Interactive 3D Cursor Tilt & 3D Scroll Entrance
function init3DEffects() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  if (window.matchMedia('(hover: hover)').matches) {
    const selector = '.tiu-card, article, .bg-white.rounded-2xl:not(#helpline-modal):not(#whatsapp-popup):not(.tiu-3d-face), .bg-white.rounded-3xl:not(.tiu-3d-face)';
    document.addEventListener('mousemove', (e) => {
      if (e.target.closest('.tiu-3d-flip-scene')) return;
      const card = e.target.closest(selector);
      if (!card) return;
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const rx = ((rect.top + rect.height / 2 - e.clientY) / (rect.height / 2)) * 5;
      const ry = ((e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)) * 5;
      card.classList.add('tiu-3d-tilt');
      card.style.setProperty('--rx', rx.toFixed(2) + 'deg');
      card.style.setProperty('--ry', ry.toFixed(2) + 'deg');
    });
    document.addEventListener('mouseout', (e) => {
      const card = e.target.closest(selector);
      if (card && !card.contains(e.relatedTarget)) {
        card.style.removeProperty('--rx');
        card.style.removeProperty('--ry');
      }
    });
  }

  const targets = document.querySelectorAll('main section, body > section:not(:first-of-type)');
  if (!('IntersectionObserver' in window) || !targets.length) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('tiu-3d-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  targets.forEach((el) => {
    if (el.getBoundingClientRect().top > window.innerHeight * 0.9) {
      el.classList.add('tiu-3d-reveal');
      observer.observe(el);
    }
  });

  document.querySelectorAll('.tiu-3d-flip-card').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('a, button')) return;
      card.classList.toggle('is-flipped');
    });
  });
}
