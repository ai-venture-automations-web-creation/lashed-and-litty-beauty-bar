/* =====================================================
   LASHED AND LITTY BEAUTY BAR
   script.js — Vanilla JS Interactions
   ===================================================== */

'use strict';

// ===== STICKY HEADER =====
(function initStickyHeader() {
  const header = document.getElementById('site-header');
  if (!header) return;

  let lastScroll = 0;
  let ticking = false;

  function onScroll() {
    lastScroll = window.scrollY;
    if (!ticking) {
      window.requestAnimationFrame(() => {
        if (lastScroll > 60) {
          header.classList.add('scrolled');
        } else {
          header.classList.remove('scrolled');
        }
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // Run on load in case page is already scrolled
})();


// ===== MOBILE MENU =====
(function initMobileMenu() {
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  if (!hamburger || !mobileMenu) return;

  function closeMenu() {
    hamburger.classList.remove('is-open');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileMenu.classList.remove('is-open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function openMenu() {
    hamburger.classList.add('is-open');
    hamburger.setAttribute('aria-expanded', 'true');
    mobileMenu.classList.add('is-open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.contains('is-open');
    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  // Close on mobile link click
  const mobileLinks = mobileMenu.querySelectorAll('.mobile-link');
  mobileLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (
      hamburger.classList.contains('is-open') &&
      !hamburger.contains(e.target) &&
      !mobileMenu.contains(e.target)
    ) {
      closeMenu();
    }
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && hamburger.classList.contains('is-open')) {
      closeMenu();
      hamburger.focus();
    }
  });
})();


// ===== SMOOTH SCROLL =====
(function initSmoothScroll() {
  const header = document.getElementById('site-header');

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;

      e.preventDefault();

      const headerHeight = header ? header.offsetHeight : 0;
      const targetTop = target.getBoundingClientRect().top + window.scrollY - headerHeight - 16;

      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: 'smooth'
      });

      // Update focus for accessibility
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
      target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
    });
  });
})();


// ===== INTERSECTION OBSERVER — SCROLL ANIMATIONS =====
(function initScrollAnimations() {
  const animElements = document.querySelectorAll(
    '.animate-fade-up, .animate-fade-left, .animate-fade-right'
  );

  if (!animElements.length) return;

  // Respect prefers-reduced-motion
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    animElements.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const observerOptions = {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  animElements.forEach(el => observer.observe(el));
})();


// ===== BACK TO TOP BUTTON =====
(function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;

  let ticking = false;

  function updateVisibility() {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        if (window.scrollY > 400) {
          btn.classList.add('is-visible');
        } else {
          btn.classList.remove('is-visible');
        }
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener('scroll', updateVisibility, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // Move focus to top of page
    const mainFocus = document.querySelector('#hero, body');
    if (mainFocus) {
      mainFocus.setAttribute('tabindex', '-1');
      mainFocus.focus({ preventScroll: true });
      mainFocus.addEventListener('blur', () => mainFocus.removeAttribute('tabindex'), { once: true });
    }
  });

  updateVisibility();
})();


// ===== ACTIVE NAV LINK ON SCROLL =====
(function initActiveNavLinks() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-desktop a[href^="#"]');
  if (!sections.length || !navLinks.length) return;

  const sectionIds = Array.from(sections).map(s => s.id);

  function setActiveLink() {
    const scrollY = window.scrollY + 120;
    let current = '';

    sections.forEach(section => {
      if (section.offsetTop <= scrollY) {
        current = section.id;
      }
    });

    navLinks.forEach(link => {
      link.removeAttribute('aria-current');
      link.classList.remove('active');
      const href = link.getAttribute('href');
      if (href === '#' + current) {
        link.setAttribute('aria-current', 'page');
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', setActiveLink, { passive: true });
  setActiveLink();
})();


// ===== GALLERY LIGHTBOX (simple) =====
(function initGalleryLightbox() {
  const items = document.querySelectorAll('.gallery-item');
  if (!items.length) return;

  // Build lightbox DOM
  const overlay = document.createElement('div');
  overlay.className = 'lightbox-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Image lightbox');
  overlay.style.cssText = `
    display: none;
    position: fixed;
    inset: 0;
    z-index: 9999;
    background: rgba(20, 8, 16, 0.96);
    align-items: center;
    justify-content: center;
    padding: 1.5rem;
    cursor: zoom-out;
  `;

  const img = document.createElement('img');
  img.style.cssText = `
    max-width: min(90vw, 900px);
    max-height: 85dvh;
    border-radius: 12px;
    box-shadow: 0 32px 80px rgba(0,0,0,0.6);
    object-fit: contain;
    cursor: default;
    transform: scale(0.9);
    transition: transform 0.3s cubic-bezier(0.4,0,0.2,1), opacity 0.3s ease;
    opacity: 0;
  `;
  img.alt = '';

  const caption = document.createElement('div');
  caption.style.cssText = `
    position: absolute;
    bottom: 2rem;
    left: 50%;
    transform: translateX(-50%);
    color: rgba(255,255,255,0.7);
    font-size: 0.85rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    background: rgba(255,255,255,0.08);
    padding: 0.4rem 1rem;
    border-radius: 999px;
    backdrop-filter: blur(8px);
    white-space: nowrap;
  `;

  const closeBtn = document.createElement('button');
  closeBtn.innerHTML = '&times;';
  closeBtn.setAttribute('aria-label', 'Close lightbox');
  closeBtn.style.cssText = `
    position: absolute;
    top: 1.25rem;
    right: 1.5rem;
    background: rgba(255,255,255,0.12);
    border: none;
    color: #fff;
    font-size: 1.75rem;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background 0.2s;
    line-height: 1;
  `;
  closeBtn.addEventListener('mouseenter', () => { closeBtn.style.background = 'rgba(255,255,255,0.22)'; });
  closeBtn.addEventListener('mouseleave', () => { closeBtn.style.background = 'rgba(255,255,255,0.12)'; });

  overlay.append(img, caption, closeBtn);
  document.body.appendChild(overlay);

  let lastFocused = null;

  function openLightbox(src, alt, captionText) {
    lastFocused = document.activeElement;
    img.src = src;
    img.alt = alt || 'Gallery image';
    caption.textContent = captionText || '';
    overlay.style.display = 'flex';
    document.body.style.overflow = 'hidden';

    // Animate in
    requestAnimationFrame(() => {
      img.style.opacity = '1';
      img.style.transform = 'scale(1)';
    });
    closeBtn.focus();
  }

  function closeLightbox() {
    img.style.opacity = '0';
    img.style.transform = 'scale(0.9)';
    setTimeout(() => {
      overlay.style.display = 'none';
      document.body.style.overflow = '';
      if (lastFocused) lastFocused.focus();
    }, 300);
  }

  items.forEach(item => {
    item.style.cursor = 'zoom-in';
    item.setAttribute('role', 'button');
    item.setAttribute('tabindex', '0');

    const itemImg = item.querySelector('img');
    const overlaySpan = item.querySelector('.gallery-overlay span');

    const handler = () => {
      if (!itemImg) return;
      const fullSrc = itemImg.src.replace(/w=600/, 'w=1200').replace(/w=900/, 'w=1400');
      openLightbox(fullSrc, itemImg.alt, overlaySpan ? overlaySpan.textContent : '');
    };

    item.addEventListener('click', handler);
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handler();
      }
    });
  });

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeLightbox();
  });

  closeBtn.addEventListener('click', closeLightbox);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.style.display === 'flex') {
      closeLightbox();
    }
  });
})();


// ===== LAZY LOAD IMAGES (polyfill for older browsers) =====
(function initLazyLoad() {
  if ('loading' in HTMLImageElement.prototype) return; // Native support

  const lazyImages = document.querySelectorAll('img[loading="lazy"]');
  if (!lazyImages.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        if (img.dataset.src) {
          img.src = img.dataset.src;
        }
        observer.unobserve(img);
      }
    });
  }, { rootMargin: '200px 0px' });

  lazyImages.forEach(img => observer.observe(img));
})();


// ===== ACTIVE NAV STYLE (CSS class for .active) =====
// Inject active nav style dynamically
(function injectActiveNavStyle() {
  const style = document.createElement('style');
  style.textContent = `
    .nav-desktop a.active {
      color: #fff;
      background: rgba(255,255,255,0.12);
    }
  `;
  document.head.appendChild(style);
})();


// ===== SERVICE CARD HOVER TILT (subtle) =====
(function initCardTilt() {
  const cards = document.querySelectorAll('.service-card');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced || !cards.length) return;

  // Only on non-touch devices
  if ('ontouchstart' in window) return;

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      const tiltX = -(y * 6);
      const tiltY = x * 6;
      card.style.transform = `translateY(-6px) perspective(600px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.4s ease';
      setTimeout(() => { card.style.transition = ''; }, 400);
    });
  });
})();


// ===== PHONE NUMBER CLICK TRACKING (for analytics readiness) =====
(function initPhoneTracking() {
  document.querySelectorAll('a[href^="tel:"]').forEach(link => {
    link.addEventListener('click', () => {
      // Ready for GA4 / GTM events:
      // if (typeof gtag !== 'undefined') {
      //   gtag('event', 'phone_call', { event_category: 'engagement', event_label: link.href });
      // }
      if (typeof console !== 'undefined') {
        console.log('[Lashed & Litty] Phone CTA clicked:', link.href);
      }
    });
  });
})();
