/**
 * KROT AI Landing - Main JavaScript
 * Navigation, scroll effects, animations, form validation
 */
(function() {
  "use strict";

  /**
   * Helper: Select elements
   */
  const select = (el, all = false) => {
    el = el.trim();
    return all ? [...document.querySelectorAll(el)] : document.querySelector(el);
  };

  /**
   * Helper: Add event listener
   */
  const on = (type, el, listener, all = false) => {
    const selectEl = select(el, all);
    if (selectEl) {
      if (all) {
        selectEl.forEach(e => e.addEventListener(type, listener));
      } else {
        selectEl.addEventListener(type, listener);
      }
    }
  };

  /**
   * Theme Switcher (Desktop + Mobile)
   * Uses event delegation for reliability
   */
  const html = document.documentElement;

  function setTheme(theme) {
    html.setAttribute('data-bs-theme', theme);

    // Update hCaptcha theme attribute (applies on next render/page load)
    const hcaptchaEl = select('.h-captcha');
    if (hcaptchaEl) {
      hcaptchaEl.setAttribute('data-theme', theme);
    }
  }

  function syncThemeCheckboxes(isChecked) {
    const checkboxes = document.querySelectorAll('.theme-checkbox');
    checkboxes.forEach(cb => cb.checked = isChecked);
  }

  function handleThemeChange(checkbox) {
    const newTheme = checkbox.checked ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    syncThemeCheckboxes(checkbox.checked);
  }

  // Initialize theme
  const savedTheme = localStorage.getItem('theme');
  const currentTheme = savedTheme || 'dark';
  setTheme(currentTheme);
  syncThemeCheckboxes(currentTheme === 'dark');

  // Theme toggle: handle both click and change events
  // Using click on wrapper for better mobile support
  document.addEventListener('click', function(e) {
    const themeSwitch = e.target.closest('.theme-switch');
    if (themeSwitch) {
      e.preventDefault();
      e.stopPropagation();

      const checkbox = themeSwitch.querySelector('.theme-checkbox');
      if (checkbox) {
        checkbox.checked = !checkbox.checked;
        handleThemeChange(checkbox);
      }
    }
  });

  // Fallback: also listen to change events (for keyboard/accessibility)
  document.addEventListener('change', function(e) {
    if (e.target.classList.contains('theme-checkbox')) {
      handleThemeChange(e.target);
    }
  });

  /**
   * Navbar links active state on scroll
   */
  const navbarlinks = select('#navbarNav .nav-link', true);
  const navbarlinksActive = () => {
    const position = window.scrollY + 200;
    navbarlinks.forEach(navbarlink => {
      if (!navbarlink.hash) return;
      const section = select(navbarlink.hash);
      if (!section) return;
      if (position >= section.offsetTop && position <= (section.offsetTop + section.offsetHeight)) {
        navbarlink.classList.add('active');
      } else {
        navbarlink.classList.remove('active');
      }
    });
  };

  /**
   * Toggle .header-scrolled class to #header when page is scrolled
   */
  const selectHeader = select('#header');
  const headerScrolled = () => {
    if (!selectHeader) return;
    if (window.scrollY > 100) {
      selectHeader.classList.add('header-scrolled');
    } else {
      selectHeader.classList.remove('header-scrolled');
    }
  };

  /**
   * Back to top button
   */
  const backtotop = select('.back-to-top');
  const toggleBacktotop = () => {
    if (!backtotop) return;
    if (window.scrollY > 100) {
      backtotop.classList.add('active');
    } else {
      backtotop.classList.remove('active');
    }
  };

  /**
   * Combined scroll handler (performance optimization)
   */
  const handleScroll = () => {
    navbarlinksActive();
    headerScrolled();
    toggleBacktotop();
  };

  // Initialize scroll handler
  window.addEventListener('load', handleScroll);
  document.addEventListener('scroll', handleScroll, { passive: true });

  /**
   * Scroll to element with header offset
   */
  const scrollto = (el) => {
    const header = select('#header');
    const offset = header ? header.offsetHeight : 0;
    const element = select(el);
    if (element) {
      window.scrollTo({
        top: element.offsetTop - offset,
        behavior: 'smooth'
      });
    }
  };

  /**
   * Close Bootstrap Offcanvas on nav link click (mobile)
   */
  const offcanvasNav = select('#navbarOffcanvas');
  if (offcanvasNav) {
    on('click', '#navbarOffcanvas .nav-link, #navbarOffcanvas .btn', function(e) {
      if (this.hash || this.getAttribute('href')?.startsWith('#')) {
        // Get Bootstrap Offcanvas instance and hide it
        const bsOffcanvas = bootstrap.Offcanvas.getInstance(offcanvasNav);
        if (bsOffcanvas) {
          bsOffcanvas.hide();
        }
      }
    }, true);

    /**
     * Toggle header z-index when offcanvas opens/closes
     * Fallback for browsers without :has() support
     */
    const header = select('#header');
    if (header) {
      offcanvasNav.addEventListener('show.bs.offcanvas', () => {
        header.classList.add('offcanvas-open');
      });
      offcanvasNav.addEventListener('hide.bs.offcanvas', () => {
        header.classList.remove('offcanvas-open');
      });
      offcanvasNav.addEventListener('hidden.bs.offcanvas', () => {
        header.classList.remove('offcanvas-open');
      });
    }
  }

  /**
   * Scroll with offset on links with hash
   */
  on('click', 'a[href^="#"]', function(e) {
    const hash = this.hash;
    if (hash && select(hash)) {
      e.preventDefault();
      scrollto(hash);
    }
  }, true);

  /**
   * Scroll with offset on page load with hash links in the url
   */
  window.addEventListener('load', () => {
    if (window.location.hash && select(window.location.hash)) {
      scrollto(window.location.hash);
    }
  });

  /**
   * Preloader
   */
  const preloader = select('#preloader');
  if (preloader) {
    window.addEventListener('load', () => {
      preloader.remove();
    });
  }

  /**
   * Animation on scroll (AOS)
   */
  window.addEventListener('load', () => {
    if (typeof AOS !== 'undefined') {
      AOS.init({
        duration: 1000,
        easing: "ease-in-out",
        once: true,
        mirror: false
      });
    }
  });

  /**
   * Bootstrap Form Validation
   * Prevents form submission if invalid, shows validation feedback
   */
  window.addEventListener('load', () => {
    const forms = select('.needs-validation', true);

    forms.forEach(form => {
      form.addEventListener('submit', event => {
        if (!form.checkValidity()) {
          event.preventDefault();
          event.stopPropagation();
        }
        form.classList.add('was-validated');
      }, false);
    });
  });

  /**
   * Contact Form Submission Handler
   * Note: Backend (forms/contact.php) is currently disabled
   */
  const contactForm = select('#contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', async function(e) {
      e.preventDefault();

      // Check Bootstrap validation first
      if (!this.checkValidity()) {
        this.classList.add('was-validated');
        return;
      }

      const submitBtn = this.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;

      // Show loading state
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Отправка...';

      try {
        const formData = new FormData(this);
        const response = await fetch('forms/contact.php', {
          method: 'POST',
          body: formData
        });

        const result = await response.json();

        if (response.ok && result.success) {
          // Success - show message and reset form
          showFormMessage('success', 'Спасибо! Ваше сообщение отправлено. Мы свяжемся с вами в ближайшее время.');
          this.reset();
          this.classList.remove('was-validated');
        } else {
          // Server returned error
          showFormMessage('danger', result.message || 'Произошла ошибка. Пожалуйста, попробуйте позже.');
        }
      } catch (error) {
        // Network or other error
        console.error('Form submission error:', error);
        showFormMessage('danger', 'Не удалось отправить сообщение. Проверьте подключение к интернету.');
      } finally {
        // Restore button
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }
    });
  }

  /**
   * Show form feedback message
   */
  function showFormMessage(type, message) {
    const contactForm = select('#contactForm');
    if (!contactForm) return;

    // Remove existing message if any
    const existingMsg = contactForm.querySelector('.form-message');
    if (existingMsg) existingMsg.remove();

    // Create and insert message
    const msgDiv = document.createElement('div');
    msgDiv.className = `alert alert-${type} form-message mt-3`;
    msgDiv.role = 'alert';
    msgDiv.textContent = message;

    contactForm.appendChild(msgDiv);

    // Auto-remove after 5 seconds for success
    if (type === 'success') {
      setTimeout(() => msgDiv.remove(), 5000);
    }
  }

  /**
   * =========================================================================
   * Contact Form - Premium Version with Validation & States
   * =========================================================================
   */
  const newContactForm = select('#contact-form');
  if (newContactForm) {
    const submitBtn = select('#contact-submit-btn');
    const formCard = newContactForm.closest('.contact-form-card');
    const successState = select('#contact-success');
    const resetBtn = select('#contact-reset-btn');

    // Form field elements
    const fields = {
      name: select('#contact-name'),
      company: select('#contact-company'),
      email: select('#contact-email'),
      phone: select('#contact-phone'),
      message: select('#contact-message')
    };

    // Botcheck field for spam protection (Web3Forms)
    const botcheck = newContactForm.querySelector('input[name="botcheck"]');

    /**
     * Phone mask: +7 (XXX) XXX-XX-XX
     * Smart backspace handling - deletes digits even when cursor is on formatting chars
     */
    function initPhoneMask(input) {
      if (!input) return;

      // Extract digits and normalize (8 -> 7, prepend 7 if needed)
      function getDigits(value) {
        let digits = value.replace(/\D/g, '');
        if (digits.startsWith('8')) {
          digits = '7' + digits.slice(1);
        }
        if (!digits.startsWith('7') && digits.length > 0) {
          digits = '7' + digits;
        }
        return digits.slice(0, 11);
      }

      // Format digits as +7 (XXX) XXX-XX-XX
      function formatPhone(digits) {
        let f = '';
        if (digits.length > 0) f = '+' + digits[0];
        if (digits.length > 1) f += ' (' + digits.slice(1, 4);
        if (digits.length >= 4) f += ')';
        if (digits.length > 4) f += ' ' + digits.slice(4, 7);
        if (digits.length > 7) f += '-' + digits.slice(7, 9);
        if (digits.length > 9) f += '-' + digits.slice(9, 11);
        return f;
      }

      // Count digits before a given position in a string
      function countDigitsBefore(str, pos) {
        let count = 0;
        for (let i = 0; i < pos && i < str.length; i++) {
          if (/\d/.test(str[i])) count++;
        }
        return count;
      }

      // Find cursor position after N digits in formatted string
      function findPosAfterDigits(str, digitCount) {
        let counted = 0;
        for (let i = 0; i < str.length; i++) {
          if (counted >= digitCount) return i;
          if (/\d/.test(str[i])) counted++;
        }
        return str.length;
      }

      // Store state before input changes
      input.addEventListener('keydown', function(e) {
        this._prevValue = this.value;
        this._prevCursor = this.selectionStart;

        // Allow: backspace, delete, tab, escape, enter, arrows
        if ([8, 9, 27, 13, 46, 37, 38, 39, 40].includes(e.keyCode) ||
            (e.ctrlKey && [65, 67, 86, 88].includes(e.keyCode)) ||
            (e.metaKey && [65, 67, 86, 88].includes(e.keyCode))) {
          return;
        }
        // Block non-numeric input
        if (!/[0-9+]/.test(e.key)) {
          e.preventDefault();
        }
      });

      input.addEventListener('input', function(e) {
        const prevValue = this._prevValue || '';
        const prevCursor = this._prevCursor || 0;

        let digits = getDigits(this.value);
        const prevDigits = getDigits(prevValue);

        const isBackspace = e.inputType === 'deleteContentBackward';
        const isDelete = e.inputType === 'deleteContentForward';

        // If deleting but digit count unchanged, user deleted only formatting char
        // So we need to also delete the adjacent digit
        if ((isBackspace || isDelete) && digits === prevDigits && digits.length > 0) {
          const digitsBeforeCursor = countDigitsBefore(prevValue, prevCursor);

          if (isBackspace && digitsBeforeCursor > 0) {
            // Remove digit before cursor
            digits = digits.slice(0, digitsBeforeCursor - 1) + digits.slice(digitsBeforeCursor);
          } else if (isDelete && digitsBeforeCursor < digits.length) {
            // Remove digit after cursor
            digits = digits.slice(0, digitsBeforeCursor) + digits.slice(digitsBeforeCursor + 1);
          }
        }

        const formatted = formatPhone(digits);
        this.value = formatted;

        // Smart cursor positioning
        if (isBackspace || isDelete) {
          const targetDigits = isBackspace
            ? Math.max(0, countDigitsBefore(prevValue, prevCursor) - 1)
            : countDigitsBefore(prevValue, prevCursor);
          const newCursor = findPosAfterDigits(formatted, targetDigits);
          this.setSelectionRange(newCursor, newCursor);
        }
      });

      input.addEventListener('focus', function() {
        if (!this.value) {
          this.value = '+7 (';
        }
      });

      input.addEventListener('blur', function() {
        // Clear if only prefix or incomplete
        const digits = getDigits(this.value);
        if (digits.length <= 1) {
          this.value = '';
        }
      });

      input.addEventListener('paste', function(e) {
        e.preventDefault();
        const paste = (e.clipboardData || window.clipboardData).getData('text');
        this.value = formatPhone(getDigits(paste));
      });
    }

    // Initialize phone mask
    initPhoneMask(fields.phone);

    /**
     * Validate email format
     */
    function isValidEmail(email) {
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return re.test(email);
    }

    /**
     * Validate a single field
     */
    function validateField(field) {
      // Find wrapper (supports both old and new structure)
      const wrapper = field.closest('.form-field-wrapper') || field.closest('.form-field');
      if (!wrapper) return true;

      const value = field.value.trim();
      const isRequired = field.hasAttribute('required');
      const type = field.type;

      // Reset state
      wrapper.classList.remove('has-error', 'is-valid');

      // Check required
      if (isRequired && !value) {
        wrapper.classList.add('has-error');
        return false;
      }

      // Check email format
      if (type === 'email' && value && !isValidEmail(value)) {
        wrapper.classList.add('has-error');
        return false;
      }

      // Mark as valid if has value
      if (value) {
        wrapper.classList.add('is-valid');
      }

      return true;
    }

    /**
     * Validate entire form
     */
    function validateForm() {
      let isValid = true;

      // Validate required fields
      ['name', 'company', 'email'].forEach(fieldName => {
        const field = fields[fieldName];
        if (field && !validateField(field)) {
          isValid = false;
        }
      });

      return isValid;
    }

    /**
     * Set button state
     */
    function setButtonState(state) {
      submitBtn.classList.remove('is-loading', 'is-success');
      submitBtn.disabled = false;

      if (state === 'loading') {
        submitBtn.classList.add('is-loading');
        submitBtn.disabled = true;
      } else if (state === 'success') {
        submitBtn.classList.add('is-success');
      }
    }

    /**
     * Show success state
     */
    function showSuccessState() {
      if (formCard) {
        formCard.classList.add('show-success');
      }
    }

    /**
     * Reset form to initial state
     */
    function resetForm() {
      newContactForm.reset();
      setButtonState('default');

      // Clear validation states
      Object.values(fields).forEach(field => {
        if (field) {
          const wrapper = field.closest('.form-field-wrapper') || field.closest('.form-field');
          if (wrapper) {
            wrapper.classList.remove('has-error', 'is-valid');
          }
        }
      });

      // Hide success state
      if (formCard) {
        formCard.classList.remove('show-success');
      }
    }

    /**
     * Add real-time validation on blur
     */
    Object.values(fields).forEach(field => {
      if (field) {
        field.addEventListener('blur', () => validateField(field));

        // Clear error on input
        field.addEventListener('input', () => {
          const wrapper = field.closest('.form-field-wrapper') || field.closest('.form-field');
          if (wrapper && wrapper.classList.contains('has-error')) {
            wrapper.classList.remove('has-error');
          }
        });
      }
    });

    /**
     * Form submission handler - Web3Forms Integration
     */
    newContactForm.addEventListener('submit', async function(e) {
      e.preventDefault();

      // Check botcheck (spam protection)
      if (botcheck && botcheck.checked) {
        console.warn('Spam detected');
        return;
      }

      // Validate form
      if (!validateForm()) {
        // Focus first invalid field
        const firstError = newContactForm.querySelector('.form-field-wrapper.has-error input, .form-field-wrapper.has-error textarea');
        if (firstError) {
          firstError.focus();
        }
        return;
      }

      // Show loading state
      setButtonState('loading');

      try {
        const formData = new FormData(this);

        // Send to Web3Forms API
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          body: formData
        });

        const result = await response.json();

        if (result.success) {
          // Success
          setButtonState('success');

          // Show success state after brief delay
          setTimeout(() => {
            showSuccessState();
          }, 800);
        } else {
          // Server error
          setButtonState('default');
          showFormError(result.message || 'Произошла ошибка. Пожалуйста, попробуйте позже.');
        }
      } catch (error) {
        console.error('Form submission error:', error);
        setButtonState('default');
        showFormError('Не удалось отправить сообщение. Проверьте подключение к интернету.');
      }
    });

    /**
     * Reset button handler
     */
    if (resetBtn) {
      resetBtn.addEventListener('click', resetForm);
    }

    /**
     * Show error message inline
     */
    function showFormError(message) {
      // Create error alert if not exists
      let errorAlert = newContactForm.querySelector('.form-error-alert');

      if (!errorAlert) {
        errorAlert = document.createElement('div');
        errorAlert.className = 'alert alert-danger form-error-alert mt-3 mb-0';
        errorAlert.role = 'alert';
        newContactForm.querySelector('.form-submit-section').prepend(errorAlert);
      }

      errorAlert.textContent = message;

      // Auto-remove after 5 seconds
      setTimeout(() => {
        if (errorAlert) errorAlert.remove();
      }, 5000);
    }
  }

  /**
   * Advantages Section - Enhanced Animations
   * Counter animation for metrics + card hover effects
   */
  const advantagesSection = select('#advantages');
  if (advantagesSection) {
    const metrics = select('.advantage-metric', true);
    const cards = select('#advantages .card.card-glass', true);

    /**
     * Animate counter from 0 to target value
     */
    function animateCounter(element, duration = 2000) {
      const valueEl = element.querySelector('.advantage-metric-value');
      if (!valueEl) return;

      const text = valueEl.textContent;
      const match = text.match(/(\d+)/);
      if (!match) return;

      const targetValue = parseInt(match[1], 10);
      const suffix = text.replace(/\d+/, '');
      const startTime = performance.now();

      function updateCounter(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Easing function for smooth animation
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        const currentValue = Math.round(targetValue * easeOutQuart);

        valueEl.textContent = currentValue + suffix;

        if (progress < 1) {
          requestAnimationFrame(updateCounter);
        }
      }

      requestAnimationFrame(updateCounter);
    }

    /**
     * Add staggered entrance animation to cards
     */
    function animateCards() {
      cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';

        setTimeout(() => {
          card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
          card.style.opacity = '1';
          card.style.transform = 'translateY(0)';
        }, 100 + index * 80);
      });
    }

    /**
     * Mouse parallax effect for floating metrics
     */
    function initParallaxMetrics() {
      const container = advantagesSection.querySelector('.container');
      if (!container || !metrics.length) return;

      container.addEventListener('mousemove', (e) => {
        const rect = container.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) / rect.width;
        const y = (e.clientY - rect.top - rect.height / 2) / rect.height;

        metrics.forEach((metric, index) => {
          const intensity = 15 + index * 5;
          const offsetX = x * intensity;
          const offsetY = y * intensity;

          metric.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
        });
      });

      container.addEventListener('mouseleave', () => {
        metrics.forEach((metric) => {
          metric.style.transform = 'translate(0, 0)';
          metric.style.transition = 'transform 0.5s ease';
        });
      });
    }

    /**
     * Initialize with Intersection Observer
     */
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    if (!prefersReducedMotion.matches) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            // Animate counters
            metrics.forEach((metric, index) => {
              setTimeout(() => {
                animateCounter(metric, 1500);
              }, index * 200);
            });

            // Initialize parallax
            initParallaxMetrics();

            observer.disconnect();
          }
        });
      }, { threshold: 0.3 });

      observer.observe(advantagesSection);
    }
  }

  /**
   * Hero Demo Animation - Tab Carousel with auto-switching steps
   */
  const heroDemo = select('#heroDemo');
  if (heroDemo) {
    const steps = select('.demo-step', true);
    const progressBar = select('.demo-progress-bar');
    const statusBadge = select('.demo-status');
    const statusText = select('.demo-status .status-text');
    const totalSteps = steps.length;
    let currentStep = 0;
    let animationInterval = null;
    let resumeTimeout = null;
    let isPaused = false;
    const stepDuration = 5000; // 5 seconds per step

    /**
     * Initialize the demo animation
     */
    function initDemo() {
      // Trigger staggered entrance animation
      setTimeout(() => {
        heroDemo.classList.add('initialized');
      }, 500);

      // Start the carousel after entrance animation completes
      setTimeout(() => {
        startCarousel();
      }, 1500);
    }

    /**
     * Set active step and update UI
     */
    function setActiveStep(index) {
      // Mark previous steps as completed
      steps.forEach((step, i) => {
        step.classList.remove('active');
        if (i < index) {
          step.classList.add('completed');
        } else if (i > index) {
          step.classList.remove('completed');
        }
      });

      // Activate current step
      if (index < totalSteps) {
        steps[index].classList.add('active');
        currentStep = index;

        // Animate progress bar
        animateProgressBar();
      }

      // Check if all steps completed
      if (index >= totalSteps) {
        completeDemo();
      }
    }

    /**
     * Animate the progress bar for current step
     */
    function animateProgressBar() {
      if (!progressBar) return;

      // Remove animation class to reset
      progressBar.classList.remove('animating');

      // Force reflow
      void progressBar.offsetWidth;

      // Re-add animation class
      progressBar.classList.add('animating');
    }

    /**
     * Start the auto-switching carousel
     */
    function startCarousel(startIndex = 0) {
      if (animationInterval) clearInterval(animationInterval);

      heroDemo.classList.add('running');
      
      if (startIndex !== null) {
        currentStep = startIndex;
        setActiveStep(currentStep);
      }

      animationInterval = setInterval(() => {
        if (!isPaused) {
          currentStep++;
          if (currentStep >= totalSteps) {
            // All steps completed
            completeDemo();
            
            // Restart after delay
            stopCarousel();
            resumeTimeout = setTimeout(() => {
              resetDemo();
              startCarousel(0);
            }, 2000);
          } else {
            setActiveStep(currentStep);
          }
        }
      }, stepDuration);
    }

    /**
     * Stop the carousel
     */
    function stopCarousel() {
      if (animationInterval) {
        clearInterval(animationInterval);
        animationInterval = null;
      }
      if (resumeTimeout) {
        clearTimeout(resumeTimeout);
        resumeTimeout = null;
      }
      heroDemo.classList.remove('running');
    }

    /**
     * Mark demo as complete
     */
    function completeDemo() {
      steps.forEach(step => {
        step.classList.remove('active');
        step.classList.add('completed');
      });

      if (statusBadge) {
        statusBadge.setAttribute('data-status', 'complete');
      }
      if (statusText) {
        statusText.textContent = 'Завершено';
      }
    }

    /**
     * Reset demo to initial state
     */
    function resetDemo() {
      steps.forEach(step => {
        step.classList.remove('active', 'completed');
      });
      currentStep = 0;

      if (statusBadge) {
        statusBadge.setAttribute('data-status', 'progress');
      }
      if (statusText) {
        statusText.textContent = 'В процессе';
      }
      if (progressBar) {
        progressBar.classList.remove('animating');
      }
    }

    /**
     * Handle manual interaction
     */
    function handleManualInteraction(index) {
      stopCarousel();
      setActiveStep(index);
      
      // Resume auto-play after delay
      resumeTimeout = setTimeout(() => {
        startCarousel(null); // Resume from current step
      }, stepDuration * 1.5);
    }

    /**
     * Handle step click - jump to specific step
     */
    steps.forEach((step, index) => {
      step.addEventListener('click', () => {
        handleManualInteraction(index);
      });
    });

    /**
     * Respect reduced motion preference
     */
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (prefersReducedMotion.matches) {
      // Show all steps as completed without animation
      steps.forEach(step => step.classList.add('completed'));
      if (progressBar) {
        progressBar.classList.add('animating');
        progressBar.style.animationDuration = '0s'; // Instant fill
      }
      completeDemo();
    } else {
      // Initialize with Intersection Observer for performance
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            initDemo();
            observer.disconnect();
          }
        });
      }, { threshold: 0.3 });

      observer.observe(heroDemo);
    }
  }

  /**
   * Solution Section - Pipeline Animation
   * Auto-switching stages with KROT AI process highlight
   */
  const solutionPipeline = select('#solutionPipeline');
  if (solutionPipeline) {
    const stages = select('.pipeline-stage', true);
    const progressSteps = select('.progress-step', true);
    const krotProcesses = select('.krot-process', true);
    const metrics = select('.solution-metric', true);
    const totalStages = stages.length;
    let currentStage = 0;
    let animationInterval = null;
    const stageDuration = 4000; // 4 seconds per stage
    const processDuration = 1000; // 1s per KROT process

    /**
     * Initialize the pipeline
     */
    function initPipeline() {
      setTimeout(() => {
        solutionPipeline.classList.add('initialized');
      }, 300);

      // Start animation after entrance
      setTimeout(() => {
        startPipelineAnimation();
      }, 1200);
    }

    /**
     * Set active stage
     */
    function setActiveStage(index) {
      // Update stages
      stages.forEach((stage, i) => {
        stage.classList.remove('active', 'completed');
        if (i < index) {
          stage.classList.add('completed');
        } else if (i === index) {
          stage.classList.add('active');
        }
      });

      // Update progress steps
      progressSteps.forEach((step, i) => {
        step.classList.remove('active', 'completed');
        if (i < index) {
          step.classList.add('completed');
        } else if (i === index) {
          step.classList.add('active');
        }
      });

      // Update progress bar
      solutionPipeline.setAttribute('data-progress', index + 1);

      // If KROT AI stage (center), animate processes
      if (index === 1) {
        animateKrotProcesses();
      } else {
        resetKrotProcesses();
      }

      currentStage = index;
    }

    /**
     * Animate KROT AI internal processes
     */
    function animateKrotProcesses() {
      krotProcesses.forEach((process, i) => {
        setTimeout(() => {
          krotProcesses.forEach(p => p.classList.remove('active'));
          process.classList.add('active');
        }, i * processDuration);
      });
    }

    /**
     * Reset KROT processes
     */
    function resetKrotProcesses() {
      krotProcesses.forEach(p => p.classList.remove('active'));
    }

    /**
     * Start the animation loop
     */
    function startPipelineAnimation() {
      if (animationInterval) return;

      setActiveStage(0);

      animationInterval = setInterval(() => {
        currentStage++;
        if (currentStage >= totalStages) {
          // Complete cycle, restart after delay
          setTimeout(() => {
            resetPipeline();
            setActiveStage(0);
            // Restart the interval
            animationInterval = setInterval(() => {
              currentStage++;
              if (currentStage >= totalStages) {
                stopPipelineAnimation();
                setTimeout(() => {
                  resetPipeline();
                  startPipelineAnimation();
                }, 2000);
              } else {
                setActiveStage(currentStage);
              }
            }, stageDuration);
          }, 2000);
          stopPipelineAnimation();
        } else {
          setActiveStage(currentStage);
        }
      }, stageDuration);
    }

    /**
     * Stop animation
     */
    function stopPipelineAnimation() {
      if (animationInterval) {
        clearInterval(animationInterval);
        animationInterval = null;
      }
    }

    /**
     * Reset pipeline to initial state
     */
    function resetPipeline() {
      stages.forEach(stage => {
        stage.classList.remove('active', 'completed');
      });
      progressSteps.forEach(step => {
        step.classList.remove('active', 'completed');
      });
      resetKrotProcesses();
      solutionPipeline.setAttribute('data-progress', '0');
      currentStage = 0;
    }

    /**
     * Handle stage clicks
     */
    stages.forEach((stage, index) => {
      stage.addEventListener('click', () => {
        stopPipelineAnimation();
        setActiveStage(index);

        // Resume after delay
        setTimeout(() => {
          currentStage = index + 1;
          if (currentStage < totalStages) {
            animationInterval = setInterval(() => {
              currentStage++;
              if (currentStage >= totalStages) {
                setTimeout(() => {
                  resetPipeline();
                  startPipelineAnimation();
                }, 2000);
                stopPipelineAnimation();
              } else {
                setActiveStage(currentStage);
              }
            }, stageDuration);
          } else {
            setTimeout(() => {
              resetPipeline();
              startPipelineAnimation();
            }, 2000);
          }
        }, stageDuration);
      });
    });

    /**
     * Initialize with Intersection Observer
     */
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    if (!prefersReducedMotion.matches) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            initPipeline();
            observer.disconnect();
          }
        });
      }, { threshold: 0.3 });

      observer.observe(solutionPipeline);
    } else {
      // Show all stages completed without animation
      solutionPipeline.classList.add('initialized');
      stages.forEach(stage => stage.classList.add('completed'));
      progressSteps.forEach(step => step.classList.add('completed'));
      solutionPipeline.setAttribute('data-progress', '3');
    }
  }

  /**
   * =========================================================================
   * How It Works Section - Process Flow Animation (Complete Redesign)
   * Premium auto-switching with KROT AI highlight and progress indicator
   * =========================================================================
   */
  const hiwProcessFlow = select('#hiwProcessFlow');
  if (hiwProcessFlow) {
    const steps = select('.hiw-step', true);
    const progressDots = select('.hiw-progress-dot', true);
    const krotProcesses = select('.krot-process-item', true);
    const totalSteps = steps.length;
    let currentStep = 0;
    let animationInterval = null;
    let krotProcessInterval = null;
    let resumeTimeout = null; // Track resume timeout
    const stepDuration = 4000; // 4 seconds per step
    const krotProcessDuration = 1200; // 1.2s per KROT process animation

    /**
     * Initialize the process flow
     */
    function initProcessFlow() {
      // Trigger entrance animations
      setTimeout(() => {
        hiwProcessFlow.classList.add('initialized');
      }, 300);

      // Start auto-switching after entrance
      setTimeout(() => {
        startProcessAnimation();
      }, 1500);
    }

    /**
     * Set active step and update all UI elements
     */
    function setActiveStep(index) {
      // Update steps
      steps.forEach((step, i) => {
        step.classList.remove('active', 'completed');
        if (i < index) {
          step.classList.add('completed');
        } else if (i === index) {
          step.classList.add('active');
        }
      });

      // Update progress dots
      progressDots.forEach((dot, i) => {
        dot.classList.remove('active', 'completed');
        if (i < index) {
          dot.classList.add('completed');
        } else if (i === index) {
          dot.classList.add('active');
        }
      });

      // Update progress bar via data attribute
      hiwProcessFlow.setAttribute('data-progress', index + 1);

      // Handle KROT AI center step (index 2 = step 3)
      if (index === 2) {
        animateKrotProcesses();
      } else {
        stopKrotProcesses();
      }

      currentStep = index;
    }

    /**
     * Animate KROT AI internal processes sequentially
     */
    function animateKrotProcesses() {
      if (krotProcessInterval) return;

      let currentProcess = 0;
      const totalProcesses = krotProcesses.length;

      // Activate first process immediately
      if (krotProcesses[0]) {
        krotProcesses[0].classList.add('active');
      }

      krotProcessInterval = setInterval(() => {
        // Remove active from all
        krotProcesses.forEach(p => p.classList.remove('active'));

        currentProcess++;
        if (currentProcess >= totalProcesses) {
          currentProcess = 0;
        }

        // Activate current process
        if (krotProcesses[currentProcess]) {
          krotProcesses[currentProcess].classList.add('active');
        }
      }, krotProcessDuration);
    }

    /**
     * Stop KROT processes animation
     */
    function stopKrotProcesses() {
      if (krotProcessInterval) {
        clearInterval(krotProcessInterval);
        krotProcessInterval = null;
      }
      krotProcesses.forEach(p => p.classList.remove('active'));
    }

    /**
     * Start the auto-switching animation
     */
    function startProcessAnimation(startIndex = 0) {
      if (animationInterval) clearInterval(animationInterval);
      
      // If starting from specific index, set it first
      if (startIndex !== null) {
        currentStep = startIndex;
        setActiveStep(currentStep);
      }

      animationInterval = setInterval(() => {
        currentStep++;
        if (currentStep >= totalSteps) {
          // All steps completed
          completeAllSteps();

          // Reset and restart after delay
          stopProcessAnimation();
          resumeTimeout = setTimeout(() => {
            resetProcessFlow();
            startProcessAnimation(0);
          }, 3000);
        } else {
          setActiveStep(currentStep);
        }
      }, stepDuration);
    }

    /**
     * Stop animation
     */
    function stopProcessAnimation() {
      if (animationInterval) {
        clearInterval(animationInterval);
        animationInterval = null;
      }
      if (resumeTimeout) {
        clearTimeout(resumeTimeout);
        resumeTimeout = null;
      }
      stopKrotProcesses();
    }

    /**
     * Mark all steps as completed
     */
    function completeAllSteps() {
      steps.forEach(step => {
        step.classList.remove('active');
        step.classList.add('completed');
      });
      progressDots.forEach(dot => {
        dot.classList.remove('active');
        dot.classList.add('completed');
      });
      hiwProcessFlow.setAttribute('data-progress', '5');
      stopKrotProcesses();
    }

    /**
     * Reset to initial state
     */
    function resetProcessFlow() {
      steps.forEach(step => {
        step.classList.remove('active', 'completed');
      });
      progressDots.forEach(dot => {
        dot.classList.remove('active', 'completed');
      });
      hiwProcessFlow.setAttribute('data-progress', '0');
      currentStep = 0;
      stopKrotProcesses();
    }

    /**
     * Handle manual interaction (click)
     */
    function handleManualInteraction(index) {
      stopProcessAnimation();
      setActiveStep(index);
      
      // Resume auto-play after delay
      resumeTimeout = setTimeout(() => {
        startProcessAnimation(null); // Resume from current step
      }, stepDuration * 1.5); // Wait a bit longer than normal step
    }

    /**
     * Handle step card clicks
     */
    steps.forEach((step, index) => {
      const card = step.querySelector('.hiw-step-card');
      if (card) {
        card.addEventListener('click', () => {
          handleManualInteraction(index);
        });

        // Keyboard accessibility
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
        card.setAttribute('aria-label', `Шаг ${index + 1}`);

        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            card.click();
          }
        });
      }
    });

    /**
     * Handle progress dot clicks
     */
    progressDots.forEach((dot, index) => {
      dot.addEventListener('click', () => {
        handleManualInteraction(index);
      });
    });

    /**
     * Initialize with Intersection Observer
     */
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    if (!prefersReducedMotion.matches) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            initProcessFlow();
            observer.disconnect();
          }
        });
      }, { threshold: 0.2 });

      observer.observe(hiwProcessFlow);
    } else {
      // Reduced motion: show all completed without animation
      hiwProcessFlow.classList.add('initialized');
      completeAllSteps();
    }
  }

})();
