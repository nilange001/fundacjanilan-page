class Navigation {
  constructor() {
    this.mobileMenuButton = document.querySelector('.mobile-menu-button');
    this.mobileMenu = document.querySelector('.mobile-menu');
    this.navLinks = document.querySelectorAll('.nav-link, .mobile-nav-link');
    this.navbar = document.querySelector('.navbar');
    

    
    this.init();
  }
  
  init() {
    if (this.mobileMenuButton && this.mobileMenu) {
      this.mobileMenuButton.addEventListener('click', (e) => {
        e.preventDefault();
        this.toggleMobileMenu();
      });

      document.addEventListener('click', (e) => {
        if (!this.mobileMenu.classList.contains('active')) return;
        if (e.target.closest('.mobile-menu, .mobile-menu-button')) return;
        this.closeMobileMenu();
      });

      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          this.closeMobileMenu();
        }
      });

      window.addEventListener('resize', () => {
        if (window.innerWidth >= 768) {
          this.closeMobileMenu();
        }
      });
    }
    
    this.navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        this.closeMobileMenu();
        
        const href = link.getAttribute('href');
        if (href && href !== '#') {

        }
      });
    });
    
    this.setActiveNavigation();
  }
  
  toggleMobileMenu() {
    if (!this.mobileMenu || !this.mobileMenuButton) {

      return;
    }

    const isExpanded = this.mobileMenu.classList.contains('active');
    this.setMobileMenuState(!isExpanded);

  }
  
  closeMobileMenu() {
    if (!this.mobileMenu || !this.mobileMenuButton) return;

    this.setMobileMenuState(false);
  }

  setMobileMenuState(isOpen) {
    this.mobileMenu.classList.toggle('active', isOpen);
    this.mobileMenuButton.classList.toggle('is-active', isOpen);
    this.mobileMenuButton.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    document.body.classList.toggle('menu-open', isOpen);
    document.documentElement.classList.toggle('menu-open', isOpen);

    const icon = this.mobileMenuButton.querySelector('svg');
    if (icon) {
      icon.innerHTML = isOpen
        ? '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>'
        : '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12h18M3 6h18M3 18h18"></path>';
    }
  }
  
  setActiveNavigation() {
    const currentPath = window.location.pathname;
    const currentPage = currentPath.split('/').pop() || 'index.html';
    

    
    this.navLinks.forEach(link => {
      link.classList.remove('active');
      link.removeAttribute('aria-current');
    });
    
    this.navLinks.forEach(link => {
      const href = link.getAttribute('href');
      const linkPage = href ? href.split('/').pop() : '';
      
      if (linkPage === currentPage || 
          (currentPage === '' && linkPage === 'index.html') ||
          (currentPage === 'index.html' && linkPage === '') ||
          href === currentPath) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');

      }
    });
  }
}

class ContactForm {
  constructor() {
    this.form = document.getElementById('contact-form');
    this.submitButton = this.form?.querySelector('button[type="submit"]');
    this.cachedUserIP = '0.0.0.0';

    try {
      const storedIP = sessionStorage.getItem('nilan_user_ip');
      if (storedIP) {
        this.cachedUserIP = storedIP;
      }
    } catch (e) {
    }

    this.init();
  }
  
  init() {
    if (!this.form) return;
    
    this.form.addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleSubmit();
    });
    
    const inputs = this.form.querySelectorAll('input, textarea');
    inputs.forEach(input => {
      input.addEventListener('blur', () => this.validateField(input));
      input.addEventListener('input', () => this.clearFieldError(input));
    });
    
    // Reset button
    const resetButton = this.form.querySelector('.btn-reset');
    if (resetButton) {
      resetButton.addEventListener('click', () => this.resetForm());
    }
    
    const startTimeInput = document.createElement('input');
    startTimeInput.type = 'hidden';
    startTimeInput.id = 'form-start-time';
    startTimeInput.value = Date.now().toString();
    this.form.appendChild(startTimeInput);
    
    const textarea = this.form.querySelector('textarea[name="description"]');
    const charCount = document.getElementById('char-count');
    if (textarea && charCount) {
      charCount.textContent = textarea.value.length;
      charCount.style.color = textarea.value.length > 2000 ? 'var(--red-600)' : 'var(--gray-600)';
      textarea.addEventListener('input', () => {
        const count = textarea.value.length;
        charCount.textContent = count;
        charCount.style.color = count > 2000 ? 'var(--red-600)' : 'var(--gray-600)';
      });
    }
  }
  
  validateField(field) {
    const value = field.value.trim();
    const required = field.hasAttribute('required');
    let isValid = true;
    let errorMessage = '';
    
    // Clear previous errors
    this.clearFieldError(field);
    
    if (required && !value) {
      isValid = false;
      errorMessage = 'To pole jest wymagane';
    } else {
      switch (field.type) {
        case 'email':
          if (value && !this.isValidEmail(value)) {
            isValid = false;
            errorMessage = 'Podaj prawidłowy adres email';
          }
          break;
        case 'text':
          if (field.name === 'name' && value && value.length < 2) {
            isValid = false;
            errorMessage = 'Imię i nazwisko musi mieć co najmniej 2 znaki';
          }
          if (field.name === 'location' && value && value.length < 2) {
            isValid = false;
            errorMessage = 'Podaj miejsce zamieszkania lub pobytu';
          }
          if (field.name === 'contact' && value && value.length < 2) {
            isValid = false;
            errorMessage = 'Podaj prawidłowe dane kontaktowe';
          }
          break;
        case 'textarea':
          if (value && value.length < 3) {
            isValid = false;
            errorMessage = 'Opis sytuacji musi mieć co najmniej 3 znaki';
          }
          break;
      }
    }
    
    if (!isValid) {
      this.showFieldError(field, errorMessage);
    }
    
    return isValid;
  }
  
  showFieldError(field, message) {
    field.classList.add('error');
    
    let errorElement = field.parentNode.querySelector('.form-error');
    if (!errorElement) {
      errorElement = document.createElement('div');
      errorElement.className = 'form-error';
      field.parentNode.appendChild(errorElement);
    }
    
    errorElement.textContent = message;
  }
  
  clearFieldError(field) {
    field.classList.remove('error');
    const errorElement = field.parentNode.querySelector('.form-error');
    if (errorElement) {
      errorElement.remove();
    }
  }
  
  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  async getUserIP() {
    if (this.cachedUserIP !== '0.0.0.0') {
      return this.cachedUserIP;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1200);

    try {
      const ipResponse = await fetch('https://api.ipify.org?format=json', {
        signal: controller.signal,
        cache: 'no-store'
      });

      if (!ipResponse.ok) {
        return this.cachedUserIP;
      }

      const ipData = await ipResponse.json();
      if (ipData?.ip) {
        this.cachedUserIP = ipData.ip;
        try {
          sessionStorage.setItem('nilan_user_ip', this.cachedUserIP);
        } catch (e) {
          // sessionStorage may be unavailable
        }
      }
    } catch (e) {
      // IP fetch failed, keep fallback value
    } finally {
      clearTimeout(timeoutId);
    }

    return this.cachedUserIP;
  }
  
  async handleSubmit() {
    const now = Date.now();

    const honeypot = document.getElementById('website');
    if (honeypot && honeypot.value.trim() !== '') {
      return;
    }

    const formStartTime = document.getElementById('form-start-time')?.value;
    if (formStartTime) {
      const fillTime = now - parseInt(formStartTime);
      if (fillTime < 1000) {
        this.showMessage('Formularz wypełniony zbyt szybko. Zaczekaj chwilę.', 'error');
        return;
      }
    }

    let isFormValid = true;
    const inputs = this.form.querySelectorAll('input[required], textarea[required]');
    
    inputs.forEach(input => {
      if (!this.validateField(input)) {
        isFormValid = false;
      }
    });
    
    // Check consent checkbox
    const consentCheckbox = this.form.querySelector('input[name="consent"]');
    if (consentCheckbox && !consentCheckbox.checked) {
      isFormValid = false;
      this.showFieldError(consentCheckbox, 'Zgoda na przetwarzanie danych osobowych jest wymagana');
    }

    const description = this.form.querySelector('textarea[name="description"]')?.value?.trim() || '';
    if (description.length > 5000) {
      isFormValid = false;
      this.showMessage('Opis sytuacji jest zbyt długi. Maksymalnie 5000 znaków.', 'error');
    }
    if (description.length < 3) {
      isFormValid = false;
      this.showMessage('Opis sytuacji jest zbyt krótki. Minimum 3 znaki.', 'error');
    }
    
    if (!isFormValid) {
      this.showMessage('Formularz zawiera błędy. Sprawdź wypełnienie pól.', 'error');
      return;
    }

    this.setLoadingState(true);

    try {
      const userIP = await this.getUserIP();

      // Dane formularza
      const formData = {
        imie_nazwisko: this.form.querySelector('input[name="name"]').value.trim(),
        miejsce_zamieszkania: this.form.querySelector('input[name="location"]').value.trim(),
        kontakt: this.form.querySelector('input[name="contact"]').value.trim(),
        opis_sytuacji: this.form.querySelector('textarea[name="description"]').value.trim(),
        zgoda_na_dane: this.form.querySelector('input[name="consent"]').checked,
        adres_ip: userIP,
        status: 'nowe'
      };
      
      const pronouns = this.form.querySelector('input[name="pronouns"]').value.trim();
      if (pronouns) formData.zaimki = pronouns;

      const apiPath = '/api/zgloszenia.php';
      let response;
      try {
        response = await fetch(apiPath, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(formData)
        });
      } catch (err) {
        this.showMessage('Błąd połączenia. Spróbuj ponownie później.', 'error');
        this.setLoadingState(false);
        return;
      }

      const responseText = await response.text();
      
      if (!response.ok) {
        let errorMessage = 'Błąd zapisu. Spróbuj ponownie później.';
        if (responseText) {
          try {
            const errorData = JSON.parse(responseText);
            if (errorData?.error) {
              errorMessage = errorData.error;
            }
          } catch (e) {
            errorMessage = responseText;
          }
        }
        this.showMessage(errorMessage, 'error');
        this.setLoadingState(false);
        return;
      }
      
      if (responseText) {
        try {
          const responseData = JSON.parse(responseText);
        } catch (e) {
          // Response parsing failed
        }
      }
      
      this.showMessage('Dane zostały pomyślnie zapisane. Dziękujemy!', 'success');
      this.showSuccessMessage();
      this.resetForm();
      return;

    } catch (error) {
      this.showMessage('Wystąpił problem z połączeniem. Spróbuj ponownie lub skontaktuj się w inny sposób', 'error');
    } finally {
      this.setLoadingState(false);
    }
  }

  setLoadingState(isLoading) {
    if (this.submitButton) {
      if (isLoading) {
        this.submitButton.disabled = true;
        this.submitButton.innerHTML = `
          <svg class="icon" style="animation: spin 1s linear infinite;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 014.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
          </svg>
          Wysyłanie...
        `;
      } else {
        this.submitButton.disabled = false;
        this.submitButton.innerHTML = `
          <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path>
          </svg>
          Wyślij zgłoszenie
        `;
      }
    }
  }

  showMessage(message, type = 'info') {
    // Remove existing messages
    const existingMessages = document.querySelectorAll('.form-message');
    existingMessages.forEach(msg => msg.remove());

    // Create new message
    const messageElement = document.createElement('div');
    messageElement.className = `form-message form-message--${type}`;
    
    const colors = {
      success: { bg: 'rgba(34, 197, 94, 0.1)', border: '#22c55e', color: '#15803d' },
      error: { bg: 'rgba(244, 63, 94, 0.1)', border: '#f43f5e', color: '#be123c' },
      info: { bg: 'rgba(59, 130, 246, 0.1)', border: '#3b82f6', color: '#1e40af' }
    };
    
    const color = colors[type] || colors.info;
    
    messageElement.style.cssText = `
      background: ${color.bg};
      border: 1px solid ${color.border};
      border-radius: 0.75rem;
      padding: 1rem;
      margin: 1rem 0;
      color: ${color.color};
      font-size: 1rem;
      line-height: 1.5;
      white-space: pre-line;
    `;
    
    messageElement.textContent = message;
    
    // Insert message at the top of form
    this.form.insertBefore(messageElement, this.form.firstChild);
    
    // Message inserted - no auto-scroll to prevent form movement
    
    // Remove message after 8 seconds (except errors)
    if (type !== 'error') {
      setTimeout(() => {
        messageElement.remove();
      }, 8000);
    }
  }
  
  showSuccessMessage() {
    // Create notification
    const toast = document.createElement('div');
    toast.className = 'toast success';
    toast.innerHTML = `
      <div class="toast-content">
        <svg class="toast-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
        </svg>
        <span>Dziękujemy za zgłoszenie. Skontaktujemy się z Tobą wkrótce.</span>
      </div>
    `;
    
    if (!document.querySelector('.toast-styles')) {
      const style = document.createElement('style');
      style.className = 'toast-styles';
      style.textContent = `
        .toast {
          position: fixed;
          top: 2rem;
          right: 2rem;
          background: white;
          border: 1px solid #d1fae5;
          border-radius: 0.5rem;
          padding: 1rem;
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
          z-index: 1000;
          animation: slideInRight 0.3s ease-out;
        }
        
        .toast.success {
          border-color: #10b981;
          color: #047857;
        }
        
        .toast-content {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        
        .toast-icon {
          width: 1.25rem;
          height: 1.25rem;
        }
        
        @keyframes slideInRight {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `;
      document.head.appendChild(style);
    }
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.style.animation = 'slideInRight 0.3s ease-out reverse';
      setTimeout(() => toast.remove(), 300);
    }, 5000);
  }
  
  resetForm() {
    this.form.reset();
    
    // Clear all errors
    const errorElements = this.form.querySelectorAll('.form-error');
    errorElements.forEach(error => error.remove());
    
    const errorFields = this.form.querySelectorAll('.error');
    errorFields.forEach(field => field.classList.remove('error'));
  }
}

// Scroll animations
class ScrollAnimations {
  constructor() {
    this.observer = null;
    this.init();
  }
  
  init() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    
    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-fade-in');
          this.observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.05,
      rootMargin: '100px'
    });
    
    const animatedElements = document.querySelectorAll('[data-animate]');
    animatedElements.forEach(el => {
      this.observer.observe(el);
    });
  }
}

class CookieConsent {
  constructor() {
    this.storageKey = 'nilan_cookie_consent_v3';
    this.banner = null;
    this.analyticsCookieNames = [
      '_nilan_analytics_id',
      '_nilan_visit_count',
      '_nilan_last_visit',
      '_nilan_last_page',
      '_nilan_session_id'
    ];
    this.init();
  }

  init() {
    const decision = this.getDecision();

    if (!decision) {
      this.renderBanner();
      return;
    }

    if (decision === 'accepted') {
      this.enableAnalyticsCookies();
    } else if (decision === 'rejected') {
      this.clearAnalyticsCookies();
    }
  }

  getDecision() {
    try {
      return localStorage.getItem(this.storageKey);
    } catch (error) {
      return null;
    }
  }

  setDecision(value) {
    try {
      localStorage.setItem(this.storageKey, value);
    } catch (error) {
      // Ignore storage errors and apply decision only for current view.
    }

    this.setCookie('nilan_cookie_consent', value, 365);

    if (value === 'accepted') {
      this.enableAnalyticsCookies();
    } else {
      this.clearAnalyticsCookies();
    }
  }

  renderBanner() {
    if (document.querySelector('.cookie-banner')) {
      return;
    }

    const banner = document.createElement('aside');
    banner.className = 'cookie-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-live', 'polite');
    banner.setAttribute('aria-label', 'Informacja o cookies');
    banner.innerHTML = `
      <div class="cookie-banner__content">
        <div class="cookie-banner__text">
          <h3 class="cookie-banner__title">Używamy cookies</h3>
          <p class="cookie-banner__description">Ta strona wykorzystuje pliki cookies w celu zapewnienia prawidłowego działania serwisu oraz analizy ruchu na stronie.</p>
        </div>
        <div class="cookie-banner__actions">
          <button type="button" class="cookie-banner__button cookie-banner__button--secondary" data-cookie-action="reject">Odrzuć</button>
          <button type="button" class="cookie-banner__button cookie-banner__button--primary" data-cookie-action="accept">Akceptuj</button>
        </div>
      </div>
    `;

    banner.querySelector('[data-cookie-action="accept"]')?.addEventListener('click', () => {
      this.setDecision('accepted');
      this.hideBanner();
    });

    banner.querySelector('[data-cookie-action="reject"]')?.addEventListener('click', () => {
      this.setDecision('rejected');
      this.hideBanner();
    });

    document.body.appendChild(banner);
    this.banner = banner;
  }

  hideBanner() {
    if (!this.banner) {
      this.banner = document.querySelector('.cookie-banner');
    }

    if (this.banner) {
      this.banner.classList.add('is-hidden');
      window.setTimeout(() => this.banner?.remove(), 220);
    }
  }

  enableAnalyticsCookies() {
    const analyticsId = this.getCookie('_nilan_analytics_id') || this.generateId('na');
    const currentVisits = parseInt(this.getCookie('_nilan_visit_count') || '0', 10);
    const nextVisits = Number.isNaN(currentVisits) ? 1 : currentVisits + 1;
    const nowIso = new Date().toISOString();

    this.setCookie('_nilan_analytics_id', analyticsId, 365);
    this.setCookie('_nilan_visit_count', String(nextVisits), 365);
    this.setCookie('_nilan_last_visit', nowIso, 365);
    this.setCookie('_nilan_last_page', window.location.pathname || '/', 365);
    this.setCookie('_nilan_session_id', this.generateId('ns'));
  }

  clearAnalyticsCookies() {
    this.analyticsCookieNames.forEach((name) => this.deleteCookie(name));
  }

  setCookie(name, value, days) {
    let expires = '';
    if (typeof days === 'number') {
      const date = new Date();
      date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
      expires = `; expires=${date.toUTCString()}`;
    }

    document.cookie = `${name}=${encodeURIComponent(value)}${expires}; path=/; SameSite=Lax`;
  }

  getCookie(name) {
    const cookieName = `${name}=`;
    const parts = document.cookie.split(';');

    for (let i = 0; i < parts.length; i += 1) {
      const part = parts[i].trim();
      if (part.indexOf(cookieName) === 0) {
        return decodeURIComponent(part.substring(cookieName.length, part.length));
      }
    }

    return null;
  }

  deleteCookie(name) {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax`;
  }

  generateId(prefix) {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  }
}

class Router {
  constructor() {
    this.routes = {
      '/': 'index.html',
      '/index.html': 'index.html',
      '/o-nas.html': 'o-nas.html',
      '/aktualnosci.html': 'aktualnosci.html',
      '/dokumenty.html': 'dokumenty.html',
      '/sponsorzy.html': 'sponsorzy.html',
      '/kontakt.html': 'kontakt.html'
    };
    
    this.init();
  }
  
  init() {
    // Handle navigation clicks
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href]');
      if (link && this.isInternalLink(link.href)) {
        e.preventDefault();
        this.navigate(link.href);
      }
    });
    
    // Handle browser back/forward buttons
    window.addEventListener('popstate', () => {
      this.loadPage(window.location.pathname);
    });
  }
  
  isInternalLink(href) {
    return href.startsWith(window.location.origin) || href.startsWith('/') || href.endsWith('.html');
  }
  
  navigate(url) {
    const path = new URL(url, window.location.origin).pathname;
    history.pushState(null, '', path);
    this.loadPage(path);
  }
  
  loadPage(path) {
    const nav = new Navigation();
    nav.setActiveNavigation();
  }
}

// Utility functions
const utils = {
  scrollTo(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
      element.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  },
  
  // Format phone number
  formatPhone(phone) {
    return phone.replace(/(\d{2})(\d{3})(\d{3})(\d{3})/, '+$1 $2 $3 $4');
  },
  
  async copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        document.execCommand('copy');
        return true;
      } catch (err) {
        return false;
      } finally {
        document.body.removeChild(textArea);
      }
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  try {
    new Navigation();
    new ContactForm();  
    new ScrollAnimations();
    new CookieConsent();
  } catch (error) {
  }

  const heartIcon = document.querySelector('.heart-icon');
  if (heartIcon) {
    heartIcon.style.color = '#e11d48'; // Tailwind red-600
    heartIcon.style.fill = '#e11d48';
    heartIcon.setAttribute('fill', '#e11d48');
    heartIcon.setAttribute('stroke', '#e11d48');
  }

  document.querySelectorAll('[data-copy]').forEach(button => {
    button.addEventListener('click', async () => {
      const text = button.getAttribute('data-copy');
      const success = await utils.copyToClipboard(text);
      if (success) {
        const originalText = button.textContent;
        button.textContent = 'Skopiowano!';
        setTimeout(() => {
          button.textContent = originalText;
        }, 2000);
      }
    });
  });

  // Performance optimizations
  const isMobile = window.innerWidth <= 768;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Disable heavy animations on mobile or when user prefers reduced motion
  if (isMobile || prefersReducedMotion) {
    document.body.classList.add('reduced-motion');
    // Remove animation attributes from elements
    document.querySelectorAll('[data-animate]').forEach(el => {
      el.removeAttribute('data-animate');
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
  }

  document.querySelectorAll('a[href^="#"]:not([href="#"])').forEach(anchor => {
    anchor.addEventListener('click', (event) => {
      const targetId = anchor.getAttribute('href');
      const targetElement = targetId ? document.querySelector(targetId) : null;

      if (!targetElement) return;

      event.preventDefault();
      const navOffset = document.querySelector('.navbar')?.offsetHeight || 0;
      const targetTop = targetElement.getBoundingClientRect().top + window.scrollY - navOffset - 12;

      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });

      history.replaceState(null, '', targetId);
    });
  });

});

// Export for use in other files
window.FundacjaNilan = {
  Navigation,
  ContactForm,
  ScrollAnimations,
  CookieConsent,
  Router,
  utils
};