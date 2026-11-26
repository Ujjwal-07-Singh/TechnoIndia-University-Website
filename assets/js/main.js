/**
 * Global JavaScript for Techno India University Website
 * Handles Mobile Menu, Sticky Navigation, and Number Counter Animations
 */

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initStickyHeader();
  initStatsCounters();
  initNotificationTicker();
  initWhatsAppWidget();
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
          const target = +counter.getAttribute('data-target');
          const duration = 2000;
          const stepTime = 20;
          const steps = duration / stepTime;
          const increment = target / steps;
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

// WhatsApp Floating Badge & 5-Second Automated Pop-Up Window
function initWhatsAppWidget() {
  const container = document.createElement('div');
  container.id = 'whatsapp-widget-container';
  container.className = 'fixed bottom-6 right-6 z-50 flex flex-col items-end font-sans';

  container.innerHTML = `
    <!-- WhatsApp Pop-up Chat Window -->
    <div id="whatsapp-popup" class="hidden mb-4 w-80 sm:w-88 max-w-[calc(100vw-2rem)] bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden transform transition-all duration-300 ease-out origin-bottom-right scale-95 opacity-0">
      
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
          <p class="mt-1.5">Are you looking for admissions guidance for <strong>2025-26</strong>, course eligibility, or fee details?</p>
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

      <!-- Badge Notification Counter -->
      <span id="whatsapp-badge-count" class="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow animate-bounce">
        1
      </span>

      <!-- Button -->
      <button id="whatsapp-badge-btn" class="w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#20ba59] text-white shadow-2xl flex items-center justify-center text-3xl transition-all duration-300 transform hover:scale-110 active:scale-95 focus:outline-none focus:ring-4 focus:ring-emerald-300" aria-label="Open WhatsApp admission chat">
        <i class="fa-brands fa-whatsapp"></i>
      </button>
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

  quickForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = (inputMsg.value || '').trim() || 'Hello, I have an admission inquiry regarding Techno India University.';
    const encoded = encodeURIComponent(text);
    window.open(`https://wa.me/919876543210?text=${encoded}`, '_blank');
    inputMsg.value = '';
    closePopup();
  });

  // Automatically trigger pop-up window after 5 seconds
  setTimeout(() => {
    if (popup.classList.contains('hidden') && !sessionStorage.getItem('tiu_whatsapp_dismissed')) {
      openPopup();
    }
  }, 5000);

  closeBtn.addEventListener('click', () => {
    sessionStorage.setItem('tiu_whatsapp_dismissed', 'true');
  });
}
