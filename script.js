/* ============================================================
   BrightSmile Dental Clinic — script.js
   Author: BrightSmile Team
   Description: All interactive features including: preloader,
   sticky navbar, hamburger menu, smooth scrolling, scroll
   animations, counter animation, testimonial slider,
   appointment form validation, and back-to-top button.
   ============================================================ */

'use strict';

/* ===== UTILITY: DOM Selector Helpers ===== */
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

/* ===== 1. PRELOADER ===== */
const initPreloader = () => {
  const preloader = $('#preloader');
  if (!preloader) return;

  window.addEventListener('load', () => {
    setTimeout(() => {
      preloader.classList.add('loaded');
      // Allow body scrolling after preloader hides
      document.body.style.overflow = '';
    }, 500);
  });

  // Prevent scroll during preload
  document.body.style.overflow = 'hidden';
};

/* ===== 2. STICKY NAVBAR ===== */
const initNavbar = () => {
  const navbar = $('#navbar');
  if (!navbar) return;

  const handleScroll = () => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll(); // Check on load
};

/* ===== 3. HAMBURGER MENU ===== */
const initHamburger = () => {
  const hamburger = $('#hamburger');
  const navLinks = $('#nav-links');
  if (!hamburger || !navLinks) return;

  const toggleMenu = () => {
    const isOpen = navLinks.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  };

  const closeMenu = () => {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  hamburger.addEventListener('click', toggleMenu);

  // Close menu when a nav link is clicked
  navLinks.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Close menu on outside click
  document.addEventListener('click', (e) => {
    if (navLinks.classList.contains('open') &&
        !navLinks.contains(e.target) &&
        !hamburger.contains(e.target)) {
      closeMenu();
    }
  });

  // Close menu on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });
};

/* ===== 4. ACTIVE NAV LINK ON SCROLL ===== */
const initActiveNavLink = () => {
  const sections = $$('section[id]');
  const navLinks = $$('.nav-link');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        }
      });
    },
    { rootMargin: '-40% 0px -55% 0px', threshold: 0 }
  );

  sections.forEach(section => observer.observe(section));
};

/* ===== 5. SCROLL ANIMATIONS ===== */
const initScrollAnimations = () => {
  const animatedElements = $$('[data-animate]');
  if (!animatedElements.length) return;

  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.12,
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const delay = el.getAttribute('data-delay') || 0;

        setTimeout(() => {
          el.classList.add('animated');
        }, Number(delay));

        observer.unobserve(el); // Animate only once
      }
    });
  }, observerOptions);

  animatedElements.forEach(el => observer.observe(el));
};

/* ===== 6. COUNTER ANIMATION ===== */
const initCounters = () => {
  const counters = $$('.stat-number[data-target]');
  if (!counters.length) return;

  const formatNumber = (num) => {
    if (num >= 1000) return (num / 1000).toFixed(0) + 'k'; // e.g. 10000 -> 10k
    return num;
  };

  const animateCounter = (el) => {
    const target = parseInt(el.getAttribute('data-target'), 10);
    const duration = 2000;
    const stepTime = 16; // ~60fps
    const steps = duration / stepTime;
    const increment = target / steps;
    let current = 0;
    let frame = 0;

    const timer = setInterval(() => {
      frame++;
      current = Math.min(target, Math.round(increment * frame));
      el.textContent = target >= 1000 ? (current / 1000).toFixed(0) + 'k' : current;

      if (current >= target) {
        clearInterval(timer);
        // Set to exact target display
        el.textContent = target >= 1000 ? formatNumber(target) : target;
      }
    }, stepTime);
  };

  // Trigger counters when hero stats come into view
  const heroStats = $('.hero-stats');
  if (!heroStats) return;

  let animated = false;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !animated) {
        animated = true;
        counters.forEach(animateCounter);
        observer.disconnect();
      }
    });
  }, { threshold: 0.4 });

  observer.observe(heroStats);
};

/* ===== 7. TESTIMONIAL SLIDER ===== */
const initTestimonialSlider = () => {
  const slider = $('#testimonial-slider');
  const prevBtn = $('#prev-btn');
  const nextBtn = $('#next-btn');
  const dotsContainer = $('#slider-dots');
  if (!slider || !prevBtn || !nextBtn) return;

  const slides = slider.querySelectorAll('.testimonial-slide');
  let currentIndex = 0;
  let autoplayTimer = null;
  const AUTOPLAY_INTERVAL = 5000;

  // Build dots
  slides.forEach((_, i) => {
    const dot = document.createElement('div');
    dot.classList.add('dot');
    if (i === 0) dot.classList.add('active');
    dot.setAttribute('aria-label', `Go to testimonial ${i + 1}`);
    dot.setAttribute('role', 'button');
    dot.setAttribute('tabindex', '0');
    dot.addEventListener('click', () => goTo(i));
    dot.addEventListener('keydown', (e) => { if (e.key === 'Enter') goTo(i); });
    dotsContainer.appendChild(dot);
  });

  const updateDots = () => {
    $$('.dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === currentIndex);
    });
  };

  const goTo = (index) => {
    currentIndex = (index + slides.length) % slides.length;
    slider.style.transform = `translateX(-${currentIndex * 100}%)`;
    updateDots();
    resetAutoplay();
  };

  const goNext = () => goTo(currentIndex + 1);
  const goPrev = () => goTo(currentIndex - 1);

  const startAutoplay = () => {
    autoplayTimer = setInterval(goNext, AUTOPLAY_INTERVAL);
  };

  const resetAutoplay = () => {
    clearInterval(autoplayTimer);
    startAutoplay();
  };

  prevBtn.addEventListener('click', goPrev);
  nextBtn.addEventListener('click', goNext);

  // Touch/swipe support
  let touchStartX = 0;
  let touchEndX = 0;

  slider.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  slider.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 50) {
      diff > 0 ? goNext() : goPrev();
    }
  }, { passive: true });

  // Pause autoplay on hover
  slider.closest('.testimonial-slider-wrapper').addEventListener('mouseenter', () => clearInterval(autoplayTimer));
  slider.closest('.testimonial-slider-wrapper').addEventListener('mouseleave', startAutoplay);

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    const testimonialsSection = $('#testimonials');
    if (!testimonialsSection) return;
    const rect = testimonialsSection.getBoundingClientRect();
    const inView = rect.top < window.innerHeight && rect.bottom > 0;
    if (inView) {
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    }
  });

  startAutoplay();
};

/* ===== 8. APPOINTMENT FORM VALIDATION ===== */
const initAppointmentForm = () => {
  const form = $('#appointment-form');
  if (!form) return;

  // Field validation rules
  const validators = {
    'patient-name': {
      validate: (v) => v.trim().length >= 2,
      message: 'Please enter your full name (at least 2 characters).',
    },
    'patient-phone': {
      validate: (v) => /^[+]?[\d\s\-().]{7,20}$/.test(v.trim()),
      message: 'Please enter a valid phone number.',
    },
    'patient-email': {
      validate: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
      message: 'Please enter a valid email address.',
    },
    'patient-service': {
      validate: (v) => v !== '',
      message: 'Please select a service.',
    },
    'patient-date': {
      validate: (v) => {
        if (!v) return false;
        const selected = new Date(v);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return selected >= today;
      },
      message: 'Please select a date from today or later.',
    },
  };

  // Set minimum date for the date input to today
  const dateInput = $('#patient-date');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
  }

  const showError = (fieldId, message) => {
    const field = $(`#${fieldId}`);
    const errorEl = $(`#error-${fieldId.replace('patient-', '')}`);
    if (field) field.classList.add('error');
    if (errorEl) errorEl.textContent = message;
  };

  const clearError = (fieldId) => {
    const field = $(`#${fieldId}`);
    const errorEl = $(`#error-${fieldId.replace('patient-', '')}`);
    if (field) field.classList.remove('error');
    if (errorEl) errorEl.textContent = '';
  };

  const validateField = (fieldId) => {
    const rule = validators[fieldId];
    if (!rule) return true;
    const field = $(`#${fieldId}`);
    if (!field) return true;
    const isValid = rule.validate(field.value);
    if (!isValid) {
      showError(fieldId, rule.message);
    } else {
      clearError(fieldId);
    }
    return isValid;
  };

  // Real-time validation on blur
  Object.keys(validators).forEach(fieldId => {
    const field = $(`#${fieldId}`);
    if (field) {
      field.addEventListener('blur', () => validateField(fieldId));
      field.addEventListener('input', () => {
        if (field.classList.contains('error')) validateField(fieldId);
      });
    }
  });

  // Form submission
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Validate all fields
    let isValid = true;
    Object.keys(validators).forEach(fieldId => {
      if (!validateField(fieldId)) isValid = false;
    });

    if (!isValid) return;

    // Simulate form submission with loading state
    const submitBtn = $('#submit-btn');
    const successMsg = $('#form-success');

    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

    setTimeout(() => {
      // Show success message
      submitBtn.style.display = 'none';
      successMsg.classList.add('show');
      form.reset();

      // Reset after 6 seconds
      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Request Appointment';
        submitBtn.style.display = '';
        successMsg.classList.remove('show');
      }, 6000);
    }, 1500);
  });
};

/* ===== 9. BACK TO TOP BUTTON ===== */
const initBackToTop = () => {
  const btn = $('#back-to-top');
  if (!btn) return;

  const toggleVisibility = () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  };

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  window.addEventListener('scroll', toggleVisibility, { passive: true });
  toggleVisibility();
};

/* ===== 10. SMOOTH SCROLL FOR ANCHOR LINKS ===== */
const initSmoothScroll = () => {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();

      const navHeight = $('#navbar')?.offsetHeight || 70;
      const targetTop = target.getBoundingClientRect().top + window.pageYOffset - navHeight;

      window.scrollTo({ top: targetTop, behavior: 'smooth' });
    });
  });
};

/* ===== 11. GALLERY HOVER EFFECT (optional entrance) ===== */
const initGallery = () => {
  const items = $$('.gallery-item');
  items.forEach((item, i) => {
    item.style.setProperty('--delay', `${i * 80}ms`);
  });
};

/* ===== 12. NEWSLETTER FORM (footer) ===== */
const initNewsletter = () => {
  const input = document.querySelector('.footer-newsletter input');
  const btn = document.querySelector('.footer-newsletter button');
  if (!input || !btn) return;

  btn.addEventListener('click', () => {
    const email = input.value.trim();
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!emailValid) {
      input.style.borderColor = '#ef5350';
      input.placeholder = 'Enter a valid email!';
      setTimeout(() => {
        input.style.borderColor = '';
        input.placeholder = 'Your email address';
      }, 2000);
      return;
    }

    btn.innerHTML = '<i class="fas fa-check"></i>';
    btn.style.background = '#43a047';
    input.value = '';
    input.placeholder = 'Subscribed! Thank you ✓';

    setTimeout(() => {
      btn.innerHTML = '<i class="fas fa-paper-plane"></i>';
      btn.style.background = '';
      input.placeholder = 'Your email address';
    }, 3000);
  });

  // Allow Enter key to submit
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') btn.click();
  });
};

/* ===== INITIALIZE ALL FEATURES ON DOM READY ===== */
document.addEventListener('DOMContentLoaded', () => {
  initPreloader();
  initNavbar();
  initHamburger();
  initActiveNavLink();
  initScrollAnimations();
  initCounters();
  initTestimonialSlider();
  initAppointmentForm();
  initBackToTop();
  initSmoothScroll();
  initGallery();
  initNewsletter();

  // Log to console for dev reference
  console.log('%c🦷 BrightSmile Dental Clinic', 'color:#1565c0; font-size:16px; font-weight:bold;');
  console.log('%cWebsite loaded successfully.', 'color:#00acc1; font-size:12px;');
});
