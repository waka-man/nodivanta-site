(function() {
  'use strict';

  const header = document.getElementById('site-header');
  const navToggle = document.querySelector('.nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  const enquiryForm = document.getElementById('enquiry-form');
  const formStatus = document.getElementById('form-status');
  const mobileMq = window.matchMedia('(max-width: 760px)');

  const setHeaderState = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };

  // Mobile nav
  const getFocusable = (container) =>
    Array.from(container.querySelectorAll('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'));

  const main = document.getElementById('main');
  const footer = document.querySelector('.site-footer');

  const setBackgroundInert = (inert) => {
    [main, footer].forEach((el) => {
      if (!el) return;
      if (inert) {
        el.setAttribute('inert', '');
        el.setAttribute('aria-hidden', 'true');
      } else {
        el.removeAttribute('inert');
        el.removeAttribute('aria-hidden');
      }
    });
  };

  const closeNav = (restoreFocus = true) => {
    if (!navToggle || !navMenu) return;
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
    navMenu.classList.remove('is-open');
    document.body.style.overflow = '';
    setBackgroundInert(false);
    if (restoreFocus) navToggle.focus();
  };

  const openNav = () => {
    if (!navToggle || !navMenu) return;
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Close menu');
    navMenu.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    setBackgroundInert(true);
    const focusable = getFocusable(navMenu);
    if (focusable[0]) focusable[0].focus();
  };

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      isOpen ? closeNav(false) : openNav();
      if (isOpen) navToggle.focus();
    });

    navMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        if (mobileMq.matches) closeNav(false);
      });
    });

    document.addEventListener('keydown', (e) => {
      if (!navMenu.classList.contains('is-open')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeNav(true);
        return;
      }
      if (e.key === 'Tab') {
        const focusable = [navToggle, ...getFocusable(navMenu)].filter(Boolean);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    const syncNavToViewport = () => {
      if (!mobileMq.matches && navMenu.classList.contains('is-open')) {
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', 'Open menu');
        navMenu.classList.remove('is-open');
        document.body.style.overflow = '';
        setBackgroundInert(false);
      }
    };
    mobileMq.addEventListener('change', syncNavToViewport);
    window.addEventListener('resize', syncNavToViewport);
  }

  // Scroll header
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    window.requestAnimationFrame(() => {
      setHeaderState();
      ticking = false;
    });
    ticking = true;
  }, { passive: true });

  // Enquiry form -> mailto
  if (enquiryForm) {
    const fieldIds = ['name', 'org', 'email', 'type', 'message'];
    const setFieldError = (id, msg) => {
      const input = enquiryForm.querySelector('#' + id);
      const err = enquiryForm.querySelector('#' + id + '-error');
      if (input) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (err) err.textContent = msg || '';
    };
    const clearErrors = () => fieldIds.forEach((id) => setFieldError(id, ''));
    fieldIds.forEach((id) => {
      const input = enquiryForm.querySelector('#' + id);
      if (input) input.addEventListener('input', () => setFieldError(id, ''));
    });

    enquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      clearErrors();
      if (formStatus) formStatus.textContent = '';

      const name = enquiryForm.querySelector('#name').value.trim();
      const org = enquiryForm.querySelector('#org').value.trim();
      const email = enquiryForm.querySelector('#email').value.trim();
      const type = enquiryForm.querySelector('#type').value;
      const message = enquiryForm.querySelector('#message').value.trim();
      const emailInput = enquiryForm.querySelector('#email');

      let firstInvalid = null;
      if (!name) { setFieldError('name', 'Please enter your full name.'); firstInvalid = firstInvalid || enquiryForm.querySelector('#name'); }
      if (!org) { setFieldError('org', 'Please enter your organization.'); firstInvalid = firstInvalid || enquiryForm.querySelector('#org'); }
      if (!email) { setFieldError('email', 'Please enter your work email address.'); firstInvalid = firstInvalid || emailInput; }
      else if (emailInput && !emailInput.validity.valid) { setFieldError('email', 'Please enter a valid work email address (e.g., name@organization.com).'); firstInvalid = firstInvalid || emailInput; }
      if (!message) { setFieldError('message', 'Please describe your system challenge or desired outcome.'); firstInvalid = firstInvalid || enquiryForm.querySelector('#message'); }

      if (firstInvalid) {
        if (formStatus) formStatus.textContent = 'Please correct the highlighted fields.';
        firstInvalid.focus();
        return;
      }

      const subject = encodeURIComponent(`${type} — ${org}`);
      const body = encodeURIComponent(
        `Name: ${name}\nOrganization: ${org}\nEmail: ${email}\nEnquiry type: ${type}\n\nSystem challenge:\n${message}\n`
      );
      const mailto = `mailto:hello@nodivanta.com?subject=${subject}&body=${body}`;
      if (formStatus) formStatus.textContent = 'Opening your email client with a pre-filled enquiry...';
      window.location.href = mailto;
    });
  }

  // Reveals
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealEls = document.querySelectorAll('[data-reveal]');
  if (!prefersReduced && 'IntersectionObserver' in window && revealEls.length) {
    document.documentElement.classList.add('reveal-ready');
    const groups = new Map();
    revealEls.forEach((el) => {
      const parent = el.parentElement;
      if (!groups.has(parent)) groups.set(parent, []);
      groups.get(parent).push(el);
    });
    groups.forEach((group) => {
      group.forEach((el, i) => el.style.setProperty('--reveal-delay', `${Math.min(i * 60, 240)}ms`));
    });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach((el) => io.observe(el));
  }

  setHeaderState();
})();
