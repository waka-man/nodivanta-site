(function () {
  'use strict';

  const header = document.getElementById('site-header');
  const navToggle = document.querySelector('.nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  const mobileMq = window.matchMedia('(max-width: 780px)');
  const main = document.getElementById('main');
  const footer = document.querySelector('.site-footer');

  // Sticky header border state
  const updateHeader = () => {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    window.requestAnimationFrame(() => {
      updateHeader();
      ticking = false;
    });
    ticking = true;
  }, { passive: true });
  updateHeader();

  // Accessible mobile drawer with inert background & focus trap
  const getFocusable = (el) =>
    Array.from(el.querySelectorAll('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'))
      .filter((n) => n.offsetParent !== null);

  const setInert = (state) => {
    [main, footer].forEach((el) => {
      if (!el) return;
      if (state) {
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
    navToggle.setAttribute('aria-label', 'Open navigation menu');
    navMenu.classList.remove('is-open');
    document.body.style.overflow = '';
    setInert(false);
    if (restoreFocus) navToggle.focus();
  };

  const openNav = () => {
    if (!navToggle || !navMenu) return;
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Close navigation menu');
    navMenu.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    setInert(true);
    const items = getFocusable(navMenu);
    if (items[0]) items[0].focus();
  };

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      isOpen ? closeNav(true) : openNav();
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
        const items = [navToggle, ...getFocusable(navMenu)];
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
    mobileMq.addEventListener('change', () => {
      if (!mobileMq.matches && navMenu.classList.contains('is-open')) closeNav(false);
    });
  }

  // Reusable Accessible Tab Groups (Five-stage framework & horizontal pill tabs)
  const tabGroups = Array.from(document.querySelectorAll('[data-tab-group]'));
  tabGroups.forEach((group) => {
    const tabs = Array.from(group.querySelectorAll('[role="tab"]'));
    const panels = Array.from(group.querySelectorAll('[role="tabpanel"]'));
    if (!tabs.length) return;

    const activate = (tab) => {
      const targetId = tab.getAttribute('aria-controls');
      tabs.forEach((t) => {
        const isActive = t === tab;
        t.setAttribute('aria-selected', String(isActive));
        t.setAttribute('tabindex', isActive ? '0' : '-1');
      });
      panels.forEach((p) => {
        p.hidden = p.id !== targetId;
      });
    };

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          const next = tabs[(idx + 1) % tabs.length];
          activate(next);
          next.focus();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          const prev = tabs[(idx - 1 + tabs.length) % tabs.length];
          activate(prev);
          prev.focus();
        }
      });
    });
  });

  // Country Switcher (Flagships: Local Language Model Hub — Uganda initial focus)
  const countryTabs = Array.from(document.querySelectorAll('.country-tab'));
  if (countryTabs.length) {
    const statusEl = document.getElementById('country-status-text');
    const copy = {
      uganda: '<strong>Uganda (Initial geographic focus · In design):</strong> Programme architecture is establishing structured community participation, review protocols and evaluation pathways for Ugandan languages across voice and text. No datasets or trained models are published yet.',
      rwanda: '<strong>Rwanda (Future expansion):</strong> Considered for future language expansion once institutional scope and partnerships are agreed. No local-language datasets or models are available here yet. Rwanda currently serves as the initial base for the separate Rwanda Applied Intelligence &amp; Robotics Data Hub.',
      kenya: '<strong>Kenya (Future expansion):</strong> Identified for potential regional expansion pending institutional agreements. Implementation has not commenced.',
      tanzania: '<strong>Tanzania (Future expansion):</strong> Identified for potential regional expansion pending institutional agreements. Implementation has not commenced.',
      ghana: '<strong>Ghana (Future expansion):</strong> Identified for potential regional expansion pending institutional agreements. Implementation has not commenced.'
    };
    countryTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        countryTabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
        if (statusEl) statusEl.innerHTML = copy[tab.dataset.country] || copy.uganda;
      });
    });
  }

  // Enquiry Form Validation + ?interest= Query Prefill (Work With Us)
  const enquiryForm = document.getElementById('enquiry-form');
  if (enquiryForm) {
    const typeSelect = enquiryForm.querySelector('#type');
    const formStatus = document.getElementById('form-status');
    const interest = new URLSearchParams(window.location.search).get('interest');
    if (interest && typeSelect) {
      const match = Array.from(typeSelect.options).find(
        (opt) => opt.value.toLowerCase() === interest.toLowerCase()
      );
      if (match) typeSelect.value = match.value;
    }

    const fields = ['name', 'org', 'email', 'type', 'message'];
    const setErr = (id, msg) => {
      const input = enquiryForm.querySelector('#' + id);
      const err = enquiryForm.querySelector('#' + id + '-error');
      if (input) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (err) err.textContent = msg || '';
    };
    fields.forEach((id) => {
      const input = enquiryForm.querySelector('#' + id);
      if (input) input.addEventListener('input', () => setErr(id, ''));
    });

    enquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      fields.forEach((id) => setErr(id, ''));
      if (formStatus) formStatus.textContent = '';

      const name = enquiryForm.querySelector('#name').value.trim();
      const org = enquiryForm.querySelector('#org').value.trim();
      const emailInput = enquiryForm.querySelector('#email');
      const email = emailInput.value.trim();
      const type = typeSelect ? typeSelect.value : 'System Challenge';
      const message = enquiryForm.querySelector('#message').value.trim();

      let firstInvalid = null;
      if (!name) { setErr('name', 'Please enter your full name.'); firstInvalid = firstInvalid || enquiryForm.querySelector('#name'); }
      if (!org) { setErr('org', 'Please enter your organisation.'); firstInvalid = firstInvalid || enquiryForm.querySelector('#org'); }
      if (!email) { setErr('email', 'Please enter your work email address.'); firstInvalid = firstInvalid || emailInput; }
      else if (!emailInput.validity.valid) { setErr('email', 'Please enter a valid email address.'); firstInvalid = firstInvalid || emailInput; }
      if (!message) { setErr('message', 'Please describe your operational context or enquiry.'); firstInvalid = firstInvalid || enquiryForm.querySelector('#message'); }

      if (firstInvalid) {
        if (formStatus) formStatus.textContent = 'Please check the highlighted fields above.';
        firstInvalid.focus();
        return;
      }

      const subject = encodeURIComponent(`${type} - ${org}`);
      const body = encodeURIComponent(`Name: ${name}\nOrganisation: ${org}\nEmail: ${email}\nTopic: ${type}\n\nDetails:\n${message}\n`);
      if (formStatus) formStatus.textContent = 'Opening your email client with a pre-filled enquiry...';
      window.location.href = `mailto:hello@nodivanta.com?subject=${subject}&body=${body}`;
    });
  }
})();
