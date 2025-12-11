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
        // Get Bootstrap Offcanvas instance and hide it (only on mobile when offcanvas is active)
        const bsOffcanvas = bootstrap.Offcanvas.getInstance(offcanvasNav);
        if (bsOffcanvas) {
          bsOffcanvas.hide();
        }
      }
    }, true);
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
   * Initialize GLightbox (if available)
   */
  if (typeof GLightbox !== 'undefined') {
    GLightbox({
      selector: '.glightbox'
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
    let progressAnimation = null;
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
    function setActiveStep(index, isClick = false) {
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
     * Each step has its own 0% → 100% animation cycle
     * Uses CSS animation restart technique
     */
    function animateProgressBar() {
      if (!progressBar) return;

      // Remove animation class to reset
      progressBar.classList.remove('animating');

      // Force reflow to ensure the class removal is processed
      void progressBar.offsetWidth;

      // Re-add animation class to start fresh animation
      progressBar.classList.add('animating');
    }

    /**
     * Start the auto-switching carousel
     */
    function startCarousel() {
      if (animationInterval) return;

      heroDemo.classList.add('running');
      setActiveStep(0);

      animationInterval = setInterval(() => {
        if (!isPaused) {
          currentStep++;
          if (currentStep >= totalSteps) {
            // All steps completed, restart after delay
            setTimeout(() => {
              resetDemo();
              startCarousel();
            }, 2000);
            stopCarousel();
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
      // Progress bar stays at 100% (animation finished state)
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
        // Remove animation class to reset to 0%
        progressBar.classList.remove('animating');
      }
    }

    /**
     * Handle step click - jump to specific step
     */
    steps.forEach((step, index) => {
      step.addEventListener('click', () => {
        stopCarousel();
        setActiveStep(index, true);

        // Resume carousel after a delay
        setTimeout(() => {
          if (!isPaused) {
            currentStep++;
            if (currentStep < totalSteps) {
              animationInterval = setInterval(() => {
                if (!isPaused) {
                  currentStep++;
                  if (currentStep >= totalSteps) {
                    setTimeout(() => {
                      resetDemo();
                      startCarousel();
                    }, 2000);
                    stopCarousel();
                  } else {
                    setActiveStep(currentStep);
                  }
                }
              }, stepDuration);
            } else {
              // Clicked last step, complete and restart
              completeDemo();
              setTimeout(() => {
                resetDemo();
                startCarousel();
              }, 2000);
            }
          }
        }, stepDuration);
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

})();
