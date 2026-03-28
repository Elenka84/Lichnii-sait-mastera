(() => {
  const body = document.body;
  const html = document.documentElement;
  const metaTheme = document.querySelector('meta[name="theme-color"]');

  const welcomeOverlay = document.getElementById('welcomeOverlay');
  const welcomeDismiss = document.getElementById('welcomeDismiss');
  const welcomeRemember = document.getElementById('welcomeRemember');

  if (welcomeOverlay && !html.classList.contains('welcome-skip')) {
    body.classList.add('welcome-open');
    welcomeDismiss.addEventListener('click', () => {
      if (welcomeRemember.checked) {
        localStorage.setItem('coffeemaster-hide-welcome', '1');
        html.classList.add('welcome-skip');
      } else {
        welcomeOverlay.classList.add('welcome-hidden');
      }
      body.classList.remove('welcome-open');
    });
  }

  function effectiveTheme() {
    const stored = localStorage.getItem('coffeemaster-theme');
    if (stored === 'dark' || stored === 'light') return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    if (theme === 'dark') {
      html.setAttribute('data-theme', 'dark');
      if (metaTheme) metaTheme.setAttribute('content', '#1a1410');
    } else {
      html.removeAttribute('data-theme');
      if (metaTheme) metaTheme.setAttribute('content', '#7c4a28');
    }
    const label =
      theme === 'dark'
        ? 'Переключить на светлую тему'
        : 'Переключить на тёмную тему';
    document.querySelectorAll('.theme-toggle').forEach((btn) => {
      btn.setAttribute('aria-label', label);
    });
  }

  applyTheme(effectiveTheme());

  document.querySelectorAll('#themeToggleDesktop, #themeToggleMobile').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = effectiveTheme() === 'dark' ? 'light' : 'dark';
      localStorage.setItem('coffeemaster-theme', next);
      applyTheme(next);
    });
  });

  const mobileToggle = document.getElementById('mobileToggle');
  const mobilePanel = document.getElementById('mobilePanel');
  const mobileLinks = mobilePanel.querySelectorAll('a');

  function closeMobileMenu() {
    mobileToggle.setAttribute('aria-expanded', 'false');
    mobilePanel.classList.remove('show');
    body.classList.remove('menu-open');
  }

  function openMobileMenu() {
    mobileToggle.setAttribute('aria-expanded', 'true');
    mobilePanel.classList.add('show');
    body.classList.add('menu-open');
  }

  mobileToggle.addEventListener('click', () => {
    const isOpen = mobileToggle.getAttribute('aria-expanded') === 'true';
    if (isOpen) closeMobileMenu();
    else openMobileMenu();
  });

  mobileLinks.forEach((link) => {
    link.addEventListener('click', closeMobileMenu);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (welcomeOverlay && !welcomeOverlay.classList.contains('welcome-hidden') && !html.classList.contains('welcome-skip')) {
      welcomeOverlay.classList.add('welcome-hidden');
      body.classList.remove('welcome-open');
      return;
    }
    closeMobileMenu();
  });

  const scrollTopBtn = document.getElementById('scrollTopBtn');
  if (scrollTopBtn) {
    const toggleScrollBtn = () => {
      const show = window.scrollY > 420;
      scrollTopBtn.hidden = !show;
      scrollTopBtn.setAttribute('aria-hidden', show ? 'false' : 'true');
    };
    window.addEventListener('scroll', toggleScrollBtn, { passive: true });
    toggleScrollBtn();
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  const faqList = document.getElementById('faqList');

  faqList.addEventListener('click', (event) => {
    const button = event.target.closest('.faq-question');
    if (!button) return;

    const item = button.closest('.faq-item');
    const isActive = item.classList.contains('active');
    const allItems = faqList.querySelectorAll('.faq-item');

    allItems.forEach((faqItem) => {
      faqItem.classList.remove('active');
      faqItem.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
      faqItem.querySelector('.faq-sign').textContent = '+';
    });

    if (!isActive) {
      item.classList.add('active');
      button.setAttribute('aria-expanded', 'true');
      item.querySelector('.faq-sign').textContent = '−';
    }
  });

  const form = document.getElementById('requestForm');
  const successMessage = document.getElementById('successMessage');
  const errorMessage = document.getElementById('errorMessage');

  const fields = {
    name: {
      input: document.getElementById('name'),
      error: document.getElementById('nameError'),
      validate: (value) => value.trim().length >= 2,
    },
    phone: {
      input: document.getElementById('phone'),
      error: document.getElementById('phoneError'),
      validate: (value) => value.replace(/[^\d+]/g, '').length >= 10,
    },
  };

  function hideMessages() {
    successMessage.classList.remove('show');
    errorMessage.classList.remove('show');
  }

  function setFieldState(fieldConfig, isValid) {
    fieldConfig.input.setAttribute('aria-invalid', String(!isValid));
    fieldConfig.error.classList.toggle('active', !isValid);
  }

  function validateForm() {
    let isFormValid = true;

    Object.values(fields).forEach((field) => {
      const isValid = field.validate(field.input.value);
      setFieldState(field, isValid);
      if (!isValid) isFormValid = false;
    });

    return isFormValid;
  }

  Object.values(fields).forEach((field) => {
    field.input.addEventListener('input', () => {
      const isValid = field.validate(field.input.value);
      setFieldState(field, isValid);
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    hideMessages();

    const isValid = validateForm();

    if (!isValid) {
      errorMessage.classList.add('show');
      const firstInvalidField = Object.values(fields).find(
        (field) => field.input.getAttribute('aria-invalid') === 'true'
      );
      if (firstInvalidField) firstInvalidField.input.focus();
      return;
    }

    successMessage.classList.add('show');
    form.reset();

    Object.values(fields).forEach((field) => {
      setFieldState(field, true);
    });
  });
})();
