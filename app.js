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

  document.getElementById('modeToggleBtn')?.addEventListener('click', () => {
    const nextMode = root.getAttribute('data-mode') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-mode', nextMode);
    localStorage.setItem('wow_mode', nextMode);
  });

  // Mobile Menu
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileNav = document.getElementById('mobileNav');
  if (mobileMenuBtn && mobileNav) {
    mobileMenuBtn.addEventListener('click', () => {
      const hidden = mobileNav.hasAttribute('hidden');
      mobileNav.toggleAttribute('hidden', !hidden);
      mobileMenuBtn.setAttribute('aria-expanded', String(hidden));
    });
    mobileNav.querySelectorAll('a, button').forEach((el) => {
      el.addEventListener('click', () => {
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
      if (btn.dataset.service === 'Emergency') {
        openChatWithPrompt('24/7 Emergency');
        return;
      }
      if (serviceSelect) serviceSelect.value = btn.dataset.service;
      if (estimateSuccess && !estimateSuccess.hasAttribute('hidden')) {
        estimateSuccess.setAttribute('hidden', '');
        estimateForm?.removeAttribute('hidden');
      }
      estimateSection?.scrollIntoView({ behavior: 'smooth' });
      document.getElementById('areaInput')?.focus();
    });
  });

  // Estimate Form Submission
  const estimateSuccessMsg = document.getElementById('estimateSuccessMsg');
  const resetEstimateBtn = document.getElementById('resetEstimateBtn');

  if (estimateForm && estimateSuccess) {
    estimateForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!estimateForm.reportValidity()) return;
      const name = document.getElementById('nameInput').value.trim();
      const service = serviceSelect.value;
      const area = document.getElementById('areaInput').value.trim();
      const urgency = document.querySelector('input[name="urgency"]:checked')?.value;

      estimateSuccessMsg.textContent =
        urgency === 'emergency'
          ? `Urgent request #WOJ-${Math.floor(1000 + Math.random() * 9000)} logged for ${name} in ${area}. Our dispatch team is reviewing it now.`
          : `Thanks, ${name}! Your ${service} request for ${area} is confirmed. Expect an email reply shortly.`;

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

  // ========================================================================
  // Dummy Interactive Chatbot for Contact & Request Submission
  // ========================================================================
  const chatLauncher = document.getElementById('chatLauncher');
  const chatWindow = document.getElementById('chatWindow');
  const chatCloseBtn = document.getElementById('chatCloseBtn');
  const chatMessages = document.getElementById('chatMessages');
  const chatForm = document.getElementById('chatForm');
  const chatInput = document.getElementById('chatInput');
  const quickReplies = document.getElementById('chatQuickReplies');

  let chatStep = 'idle'; // idle | ask_job | ask_area | ask_email | done
  const leadDraft = { job: '', area: '', email: '' };

  const appendMsg = (text, who) => {
    const div = document.createElement('div');
    div.className = `chat-msg ${who}`;
    div.textContent = text;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  };

  if (chatMessages) {
    appendMsg('Hi! Welcome to WOW ODD JOBS Toronto. Tell me what you need fixed, or pick an option below to submit a request.', 'bot');
  }

  const toggleChat = (forceOpen) => {
    if (!chatWindow || !chatLauncher) return;
    const shouldOpen = forceOpen !== undefined ? forceOpen : chatWindow.hasAttribute('hidden');
    chatWindow.toggleAttribute('hidden', !shouldOpen);
    chatLauncher.setAttribute('aria-expanded', String(shouldOpen));
    if (shouldOpen) chatInput?.focus();
  };

  const handleChatText = (rawText) => {
    const text = rawText.trim();
    if (!text) return;
    appendMsg(text, 'user');

    setTimeout(() => {
      if (chatStep === 'ask_job') {
        leadDraft.job = text;
        chatStep = 'ask_area';
        appendMsg('Got it. Which Toronto neighborhood are you in? (e.g. Parkdale, Downtown, North York)', 'bot');
        return;
      }
      if (chatStep === 'ask_area') {
        leadDraft.area = text;
        chatStep = 'ask_email';
        appendMsg('Thanks! What is the best email address to send your quote & arrival window?', 'bot');
        return;
      }
      if (chatStep === 'ask_email') {
        leadDraft.email = text;
        chatStep = 'idle';
        const ticket = `#WOJ-${Math.floor(1000 + Math.random() * 9000)}`;
        appendMsg(`All set! Request ${ticket} for "${leadDraft.job}" in ${leadDraft.area} is logged. Our Toronto coordinator will email ${leadDraft.email} within 15 minutes.`, 'bot');
        return;
      }

      const lower = text.toLowerCase();
      if (lower.includes('price') || lower.includes('cost') || lower.includes('hour')) {
        appendMsg('Standard handyman visits start at $125 for the first hour with zero hidden travel fees in Toronto. Want to submit a quick request?', 'bot');
      } else if (lower.includes('emergency')) {
        chatStep = 'ask_job';
        appendMsg('We have 24/7 emergency dispatch across Toronto. Briefly describe the urgent issue (e.g. leak, broken lock):', 'bot');
      } else if (lower.includes('book') || lower.includes('quote') || lower.includes('yes')) {
        chatStep = 'ask_job';
        appendMsg('Happy to help! What repair or project do you need done?', 'bot');
      } else {
        leadDraft.job = text;
        chatStep = 'ask_area';
        appendMsg('We can definitely help with that. Which Toronto neighborhood are you located in?', 'bot');
      }
    }, 320);
  };

  function openChatWithPrompt(promptText) {
    toggleChat(true);
    handleChatText(promptText);
  }

  chatLauncher?.addEventListener('click', () => toggleChat());
  chatCloseBtn?.addEventListener('click', () => toggleChat(false));

  document.querySelectorAll('.open-chat-trigger').forEach((btn) => {
    btn.addEventListener('click', () => toggleChat(true));
  });

  quickReplies?.querySelectorAll('.quick-chip').forEach((chip) => {
    chip.addEventListener('click', () => handleChatText(chip.dataset.reply));
  });

  chatForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = chatInput.value;
    chatInput.value = '';
    handleChatText(val);
  });

  // ========================================================================
  // Floating Quote & Trust Card (Options 1 & 3) + Scroll Parallax (Option 4)
  // ========================================================================
  const floatingCard = document.getElementById('floatingCard');
  const floatingCloseBtn = document.getElementById('floatingCloseBtn');
  const floatingStatus = document.getElementById('floatingStatus');
  const estimateEl = document.getElementById('estimate');
  let floatingDismissed = false;

  if (floatingCard && estimateEl && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        if (floatingDismissed) return;
        const heroVisible = entries[0].isIntersecting || entries[0].boundingClientRect.top > 0;
        floatingCard.toggleAttribute('hidden', heroVisible);
      },
      { threshold: 0.1 }
    );
    observer.observe(estimateEl);
  }

  floatingCloseBtn?.addEventListener('click', () => {
    floatingDismissed = true;
    floatingCard?.setAttribute('hidden', '');
  });

  const statusMessages = [
    'GTA Service • 24 Hours Support',
    'Crew active near Queen West',
    'Same-day quotes • 1-Year Warranty',
    'Serving Downtown, High Park & GTA'
  ];
  let statusIdx = 0;
  if (floatingStatus) {
    setInterval(() => {
      statusIdx = (statusIdx + 1) % statusMessages.length;
      floatingStatus.textContent = statusMessages[statusIdx];
    }, 4500);
  }

  // Subtle Scroll-Linked Parallax Float on Cards (Option 4)
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const floatTargets = document.querySelectorAll('.service-card, .project-card, .landmark-card, .review-card');

  if (!reducedMotion && floatTargets.length) {
    let ticking = false;
    const updateParallax = () => {
      const vh = window.innerHeight || 900;
      floatTargets.forEach((card, i) => {
        const rect = card.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > vh) return;
        const progress = (rect.top + rect.height / 2 - vh / 2) / vh; // -0.5 to +0.5
        const dir = i % 2 === 0 ? 1 : -1;
        card.style.setProperty('--float-y', `${(progress * 8 * dir).toFixed(2)}px`);
      });
      ticking = false;
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          requestAnimationFrame(updateParallax);
          ticking = true;
        }
      },
      { passive: true }
    );
  }
});
