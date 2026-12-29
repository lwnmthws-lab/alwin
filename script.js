/* ==========================================================================
   Aarav Nair — Personal Portfolio Interactive Script
   Vanilla JavaScript (No frameworks, zero external dependencies)
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     Configuration (Editable)
     ------------------------------------------------------------------------ */
  const CONTACT_EMAIL = 'your.email@example.com';
  const TYPED_ROLES = ['Developer', 'Programmer', 'Tech Enthusiast'];

  /* ------------------------------------------------------------------------
     1. THEME TOGGLE (Dark / Light with localStorage persistence)
     ------------------------------------------------------------------------ */
  const htmlEl = document.documentElement;
  const themeToggleBtn = document.getElementById('theme-toggle');
  const THEME_STORAGE_KEY = 'portfolio-theme';

  function applyTheme(theme) {
    const validTheme = theme === 'light' ? 'light' : 'dark';
    htmlEl.setAttribute('data-theme', validTheme);
    if (themeToggleBtn) {
      const nextLabel = validTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
      themeToggleBtn.setAttribute('aria-label', nextLabel);
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', validTheme === 'dark' ? '#070712' : '#f6f7fc');
    }
  }

  // Default to dark theme unless the user previously saved light mode
  const savedTheme = (() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY);
    } catch {
      return null;
    }
  })();

  applyTheme(savedTheme || 'dark');

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const current = htmlEl.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage errors (e.g., restricted browsing mode)
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. MOBILE NAVIGATION MENU
     ------------------------------------------------------------------------ */
  const hamburgerBtn = document.getElementById('hamburger');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  function setMenuOpen(isOpen) {
    if (!hamburgerBtn || !navMenu) return;
    hamburgerBtn.classList.toggle('open', isOpen);
    navMenu.classList.toggle('open', isOpen);
    hamburgerBtn.setAttribute('aria-expanded', String(isOpen));
  }

  if (hamburgerBtn && navMenu) {
    hamburgerBtn.addEventListener('click', () => {
      const isOpen = navMenu.classList.contains('open');
      setMenuOpen(!isOpen);
    });

    // Close menu when clicking a navigation link
    navLinks.forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    // Close menu on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('open')) {
        setMenuOpen(false);
        hamburgerBtn.focus();
      }
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (
        navMenu.classList.contains('open') &&
        !navMenu.contains(e.target) &&
        !hamburgerBtn.contains(e.target)
      ) {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. NAVBAR SCROLL STATE & ACTIVE LINK HIGHLIGHTING
     ------------------------------------------------------------------------ */
  const navbar = document.getElementById('navbar');
  const sections = document.querySelectorAll('main section[id]');

  function handleScrollUI() {
    if (navbar) {
      navbar.classList.toggle('scrolled', window.scrollY > 24);
    }

    const scrollPosition = window.scrollY + 140;
    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');

      if (scrollPosition >= top && scrollPosition < top + height) {
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }

  window.addEventListener('scroll', handleScrollUI, { passive: true });
  handleScrollUI();

  /* ------------------------------------------------------------------------
     4. ANIMATED TYPING EFFECT
     ------------------------------------------------------------------------ */
  const typedEl = document.getElementById('typed-text');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (typedEl && !prefersReducedMotion && TYPED_ROLES.length > 0) {
    let roleIndex = 0;
    let charIndex = TYPED_ROLES[0].length;
    let isDeleting = true;

    function typeTick() {
      const currentRole = TYPED_ROLES[roleIndex];

      if (isDeleting) {
        charIndex -= 1;
        typedEl.textContent = currentRole.slice(0, charIndex);
      } else {
        charIndex += 1;
        typedEl.textContent = currentRole.slice(0, charIndex);
      }

      let delay = isDeleting ? 55 : 95;

      if (!isDeleting && charIndex === currentRole.length) {
        isDeleting = true;
        delay = 1700; // Pause when full word is visible
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % TYPED_ROLES.length;
        delay = 360;
      }

      window.setTimeout(typeTick, delay);
    }

    window.setTimeout(typeTick, 1600);
  }

  /* ------------------------------------------------------------------------
     5. SCROLL-REVEAL ANIMATIONS (IntersectionObserver)
     ------------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
    );

    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     6. SUBTLE CARD SPOTLIGHT HOVER EFFECT
     ------------------------------------------------------------------------ */
  const spotlightCards = document.querySelectorAll('[data-spotlight]');
  if (window.matchMedia('(pointer: fine)').matches && !prefersReducedMotion) {
    spotlightCards.forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. COPY EMAIL HELPER
     ------------------------------------------------------------------------ */
  const copyEmailBtn = document.getElementById('copy-email-btn');
  const copyEmailText = document.getElementById('copy-email-text');

  if (copyEmailBtn && copyEmailText) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.dataset.email || CONTACT_EMAIL;
      try {
        await navigator.clipboard.writeText(email);
        copyEmailText.textContent = 'Email copied!';
      } catch {
        // Fallback when Clipboard API is unavailable
        copyEmailText.textContent = email;
      }

      window.setTimeout(() => {
        copyEmailText.textContent = 'Copy email address';
      }, 2400);
    });
  }

  /* ------------------------------------------------------------------------
     8. CONTACT FORM VALIDATION & HONEST MAILTO DRAFT LAUNCH
     (Does NOT simulate backend message delivery)
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');

  const fields = {
    name: {
      input: document.getElementById('name'),
      error: document.getElementById('name-error'),
      validate: (value) => {
        if (!value) return 'Please enter your name.';
        if (value.length < 2) return 'Name must be at least 2 characters long.';
        return '';
      },
    },
    email: {
      input: document.getElementById('email'),
      error: document.getElementById('email-error'),
      validate: (value) => {
        if (!value) return 'Please enter your email address.';
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        if (!emailRegex.test(value)) return 'Please enter a valid email address.';
        return '';
      },
    },
    subject: {
      input: document.getElementById('subject'),
      error: document.getElementById('subject-error'),
      validate: (value) => {
        if (!value) return 'Please enter a subject.';
        if (value.length < 3) return 'Subject must be at least 3 characters long.';
        return '';
      },
    },
    message: {
      input: document.getElementById('message'),
      error: document.getElementById('message-error'),
      validate: (value) => {
        if (!value) return 'Please write a message.';
        if (value.length < 10) return 'Message should be at least 10 characters long.';
        return '';
      },
    },
  };

  function validateField(key) {
    const field = fields[key];
    if (!field || !field.input || !field.error) return true;

    const value = field.input.value.trim();
    const errorMessage = field.validate(value);
    const group = field.input.closest('.form-group');

    field.error.textContent = errorMessage;
    if (group) {
      group.classList.toggle('invalid', Boolean(errorMessage));
    }
    field.input.setAttribute('aria-invalid', String(Boolean(errorMessage)));

    return !errorMessage;
  }

  function showStatus(text, isError = false) {
    if (!formStatus) return;
    formStatus.hidden = false;
    formStatus.classList.toggle('error', isError);
    formStatus.textContent = text;
  }

  if (contactForm) {
    Object.keys(fields).forEach((key) => {
      const input = fields[key].input;
      if (!input) return;

      input.addEventListener('blur', () => validateField(key));
      input.addEventListener('input', () => {
        if (input.getAttribute('aria-invalid') === 'true') {
          validateField(key);
        }
      });
    });

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const results = Object.keys(fields).map((key) => validateField(key));
      const allValid = results.every(Boolean);

      if (!allValid) {
        showStatus('Please fix the highlighted fields before opening your email draft.', true);
        const firstInvalid = Object.values(fields).find(
          (f) => f.input && f.input.getAttribute('aria-invalid') === 'true'
        );
        if (firstInvalid && firstInvalid.input) {
          firstInvalid.input.focus();
        }
        return;
      }

      const nameVal = fields.name.input.value.trim();
      const emailVal = fields.email.input.value.trim();
      const subjectVal = fields.subject.input.value.trim();
      const messageVal = fields.message.input.value.trim();

      const bodyText = `Hi Aarav,\n\n${messageVal}\n\n---\nFrom: ${nameVal}\nReply-to: ${emailVal}`;
      const mailtoUrl = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
        subjectVal
      )}&body=${encodeURIComponent(bodyText)}`;

      showStatus(
        `Your message passed validation. Because this static site has no backend server, no email has been sent automatically—your default email client is opening a pre-filled draft to ${CONTACT_EMAIL}.`,
        false
      );

      // Launch the user's email client with the validated draft
      window.location.href = mailtoUrl;
    });
  }

  /* ------------------------------------------------------------------------
     9. BACK TO TOP BUTTON & FOOTER YEAR
     ------------------------------------------------------------------------ */
  const backToTopBtn = document.getElementById('back-to-top');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
