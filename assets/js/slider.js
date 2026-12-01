/**
 * Hero Interactive Slider Module with Pop-up Animation & Lightbox
 * Techno India University
 */

document.addEventListener('DOMContentLoaded', () => {
  initHeroSlider();
});

function initHeroSlider() {
  const slides = document.querySelectorAll('.hero-slide');
  const prevBtn = document.getElementById('hero-prev');
  const nextBtn = document.getElementById('hero-next');
  const dotsContainer = document.getElementById('hero-dots');

  if (!slides.length) return;

  let currentIndex = 0;
  let autoTimer = null;

  // Generate dots
  if (dotsContainer) {
    dotsContainer.innerHTML = '';
    slides.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.className = `w-3 h-3 rounded-full transition-all duration-300 ${idx === 0 ? 'bg-amber-400 w-8' : 'bg-white/60 hover:bg-white'}`;
      dot.setAttribute('aria-label', `Slide ${idx + 1}`);
      dot.addEventListener('click', () => goToSlide(idx));
      dotsContainer.appendChild(dot);
    });
  }

  function updateSlides() {
    slides.forEach((slide, idx) => {
      const img = slide.querySelector('img.hero-bg-img');
      const popupCard = slide.querySelector('.hero-popup-card');

      if (idx === currentIndex) {
        slide.classList.remove('opacity-0', 'pointer-events-none');
        slide.classList.add('opacity-100', 'z-10');
        if (img) {
          img.classList.add('scale-105');
          img.classList.remove('scale-100');
        }
        if (popupCard) {
          popupCard.classList.remove('translate-y-6', 'opacity-0', 'scale-90');
          popupCard.classList.add('translate-y-0', 'opacity-100', 'scale-100');
        }
      } else {
        slide.classList.add('opacity-0', 'pointer-events-none');
        slide.classList.remove('opacity-100', 'z-10');
        if (img) {
          img.classList.remove('scale-105');
          img.classList.add('scale-100');
        }
        if (popupCard) {
          popupCard.classList.add('translate-y-6', 'opacity-0', 'scale-90');
          popupCard.classList.remove('translate-y-0', 'opacity-100', 'scale-100');
        }
      }
    });

    if (dotsContainer) {
      const dots = dotsContainer.querySelectorAll('button');
      dots.forEach((dot, idx) => {
        if (idx === currentIndex) {
          dot.className = 'w-8 h-3 rounded-full bg-amber-400 transition-all duration-300';
        } else {
          dot.className = 'w-3 h-3 rounded-full bg-white/60 hover:bg-white transition-all duration-300';
        }
      });
    }
  }

  function nextSlide() {
    currentIndex = (currentIndex + 1) % slides.length;
    updateSlides();
  }

  function prevSlide() {
    currentIndex = (currentIndex - 1 + slides.length) % slides.length;
    updateSlides();
  }

  function goToSlide(idx) {
    currentIndex = idx;
    updateSlides();
    resetAutoPlay();
  }

  function startAutoPlay() {
    autoTimer = setInterval(nextSlide, 8000);
  }

  function resetAutoPlay() {
    clearInterval(autoTimer);
    startAutoPlay();
  }

  if (nextBtn) nextBtn.addEventListener('click', () => { nextSlide(); resetAutoPlay(); });
  if (prevBtn) prevBtn.addEventListener('click', () => { prevSlide(); resetAutoPlay(); });

  // Pop-up Lightbox Modal Handlers
  const modal = document.getElementById('hero-photo-modal');
  const modalImg = document.getElementById('hero-modal-img');
  const modalTitle = document.getElementById('hero-modal-title');
  const modalDesc = document.getElementById('hero-modal-desc');
  const modalClose = document.getElementById('hero-modal-close');

  document.querySelectorAll('.hero-photo-preview-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const photo = btn.getAttribute('data-photo');
      const title = btn.getAttribute('data-title');
      const desc = btn.getAttribute('data-desc');

      if (modal && modalImg) {
        modalImg.src = photo;
        if (modalTitle) modalTitle.textContent = title;
        if (modalDesc) modalDesc.textContent = desc;
        modal.classList.remove('hidden');
        requestAnimationFrame(() => {
          modal.classList.remove('opacity-0');
          modal.querySelector('.modal-content-box')?.classList.remove('scale-95', 'opacity-0');
          modal.querySelector('.modal-content-box')?.classList.add('scale-100', 'opacity-100');
        });
      }
    });
  });

  function closePhotoModal() {
    if (!modal) return;
    const box = modal.querySelector('.modal-content-box');
    if (box) {
      box.classList.remove('scale-100', 'opacity-100');
      box.classList.add('scale-95', 'opacity-0');
    }
    modal.classList.add('opacity-0');
    setTimeout(() => modal.classList.add('hidden'), 200);
  }

  if (modalClose) modalClose.addEventListener('click', closePhotoModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closePhotoModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && !modal.classList.contains('hidden')) {
      closePhotoModal();
    }
  });

  updateSlides();
  startAutoPlay();
}
