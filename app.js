document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;

  // Theme & Light/Dark Mode Persistence
  const savedTheme = localStorage.getItem('wow_theme') || 'navy-amber';
  const savedMode = localStorage.getItem('wow_mode') || 'light';
  root.setAttribute('data-theme', savedTheme);
  root.setAttribute('data-mode', savedMode);

  const swatchBtns = document.querySelectorAll('[data-theme-pick]');
  const syncSwatches = (activeTheme) => {
    swatchBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.themePick === activeTheme);
    });
  };
  syncSwatches(savedTheme);

  swatchBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const theme = btn.dataset.themePick;
      root.setAttribute('data-theme', theme);
      localStorage.setItem('wow_theme', theme);
      syncSwatches(theme);
    });
  });

  const modeToggleBtn = document.getElementById('modeToggleBtn');
  if (modeToggleBtn) {
    modeToggleBtn.addEventListener('click', () => {
      const nextMode = root.getAttribute('data-mode') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-mode', nextMode);
      localStorage.setItem('wow_mode', nextMode);
    });
  }

  // Mobile Menu
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileNav = document.getElementById('mobileNav');
  if (mobileMenuBtn && mobileNav) {
    mobileMenuBtn.addEventListener('click', () => {
      const hidden = mobileNav.hasAttribute('hidden');
      mobileNav.toggleAttribute('hidden', !hidden);
      mobileMenuBtn.setAttribute('aria-expanded', String(hidden));
    });
    mobileNav.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        mobileNav.setAttribute('hidden', '');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Service Filters
  const filterBtns = document.querySelectorAll('.filter-btn');
  const serviceCards = document.querySelectorAll('.service-card');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      serviceCards.forEach((card) => {
        card.toggleAttribute('hidden', filter !== 'all' && card.dataset.category !== filter);
      });
    });
  });

  // Pre-fill Estimate Bar from Service Cards
  const serviceSelect = document.getElementById('serviceSelect');
  const estimateSection = document.getElementById('estimate');
  const estimateForm = document.getElementById('estimateForm');
  const estimateSuccess = document.getElementById('estimateSuccess');

  document.querySelectorAll('.service-book-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (serviceSelect) serviceSelect.value = btn.dataset.service;
      if (btn.dataset.service === 'Emergency') {
        const emRadio = document.querySelector('input[name="urgency"][value="emergency"]');
        if (emRadio) emRadio.checked = true;
      }
      if (estimateSuccess && !estimateSuccess.hasAttribute('hidden')) {
        estimateSuccess.setAttribute('hidden', '');
        estimateForm?.removeAttribute('hidden');
      }
      estimateSection?.scrollIntoView({ behavior: 'smooth' });
      document.getElementById('postalInput')?.focus();
    });
  });

  // Estimate Submission
  const estimateSuccessMsg = document.getElementById('estimateSuccessMsg');
  const resetEstimateBtn = document.getElementById('resetEstimateBtn');

  if (estimateForm && estimateSuccess) {
    estimateForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!estimateForm.reportValidity()) return;
      const name = document.getElementById('nameInput').value.trim();
      const service = serviceSelect.value;
      const urgency = document.querySelector('input[name="urgency"]:checked')?.value;

      estimateSuccessMsg.textContent =
        urgency === 'emergency'
          ? `Urgent dispatch logged for ${name} (${service}). Call (416) 520-1161 for immediate help.`
          : `Thanks, ${name}! Our Toronto team will call you within 15 minutes about ${service}.`;

      estimateForm.setAttribute('hidden', '');
      estimateSuccess.removeAttribute('hidden');
    });
  }

  resetEstimateBtn?.addEventListener('click', () => {
    estimateForm?.reset();
    estimateSuccess?.setAttribute('hidden', '');
    estimateForm?.removeAttribute('hidden');
  });

  // Newsletter
  const newsletterForm = document.getElementById('newsletterForm');
  const newsletterMsg = document.getElementById('newsletterMsg');
  newsletterForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('newsletterEmail').value.trim();
    if (!email) return;
    newsletterMsg.textContent = `Subscribed ${email}.`;
    newsletterForm.reset();
  });

  // Terms Modal
  const termsModal = document.getElementById('termsModal');
  document.getElementById('openTermsBtn')?.addEventListener('click', () => termsModal?.removeAttribute('hidden'));
  document.getElementById('closeTermsBtn')?.addEventListener('click', () => termsModal?.setAttribute('hidden', ''));
  termsModal?.addEventListener('click', (e) => {
    if (e.target === termsModal) termsModal.setAttribute('hidden', '');
  });
});
