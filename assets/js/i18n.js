/**
 * KROT AI - Internationalization Module
 * Language detection, switching, and user preference management
 *
 * Features:
 * - Detects browser language for first-time visitors
 * - Shows non-intrusive banner for non-Russian speakers
 * - Persists language choice in localStorage
 * - Handles URL-based language routing (/en/)
 */
(function() {
  'use strict';

  // =========================================================================
  // Configuration
  // =========================================================================

  const CONFIG = {
    storageKey: 'krot_preferred_lang',
    dismissedKey: 'krot_lang_banner_dismissed',
    supportedLangs: ['ru', 'en'],
    defaultLang: 'ru',
    bannerDelay: 1500, // ms before showing banner (let page load first)
    bannerAutoHide: 30000 // ms before auto-hiding banner (30s)
  };

  // =========================================================================
  // State Detection
  // =========================================================================

  /**
   * Get current language based on URL path
   * @returns {'ru'|'en'}
   */
  function getCurrentLang() {
    const path = window.location.pathname;
    return (path.startsWith('/en/') || path === '/en') ? 'en' : 'ru';
  }

  /**
   * Get user's saved language preference
   * @returns {string|null}
   */
  function getSavedLang() {
    try {
      return localStorage.getItem(CONFIG.storageKey);
    } catch (e) {
      // localStorage may be blocked (private browsing, etc.)
      return null;
    }
  }

  /**
   * Save user's language preference
   * @param {string} lang
   */
  function saveLang(lang) {
    try {
      localStorage.setItem(CONFIG.storageKey, lang);
    } catch (e) {
      // Silently fail if localStorage unavailable
    }
  }

  /**
   * Check if banner was already dismissed this session
   * @returns {boolean}
   */
  function isBannerDismissed() {
    try {
      return sessionStorage.getItem(CONFIG.dismissedKey) === 'true';
    } catch (e) {
      return false;
    }
  }

  /**
   * Mark banner as dismissed for this session
   */
  function dismissBanner() {
    try {
      sessionStorage.setItem(CONFIG.dismissedKey, 'true');
    } catch (e) {
      // Silently fail
    }
  }

  /**
   * Get browser's preferred language
   * @returns {string} Two-letter language code (e.g., 'ru', 'en', 'de')
   */
  function getBrowserLang() {
    const lang = navigator.language || navigator.userLanguage || '';
    return lang.slice(0, 2).toLowerCase();
  }

  /**
   * Russian-speaking locales (includes CIS countries)
   * ru - русский, uk - украинский, be - белорусский,
   * kk - казахский, ky - киргизский, uz - узбекский, tg - таджикский,
   * tk - туркменский, hy - армянский, az - азербайджанский,
   * ro - молдавский (румынский), ka - грузинский
   */
  const russianLocales = ['ru', 'uk', 'be', 'kk', 'ky', 'uz', 'tg', 'tk', 'hy', 'az', 'ro', 'ka'];

  /**
   * Check if user likely prefers English based on browser settings
   * @returns {boolean}
   */
  function shouldSuggestEnglish() {
    const browserLang = getBrowserLang();
    // If browser language is Russian or similar — don't suggest English
    return !russianLocales.includes(browserLang);
  }

  /**
   * Check if user likely prefers Russian based on browser settings
   * @returns {boolean}
   */
  function shouldSuggestRussian() {
    const browserLang = getBrowserLang();
    // If browser language is Russian or similar — suggest Russian
    return russianLocales.includes(browserLang);
  }

  // =========================================================================
  // URL Management
  // =========================================================================

  /**
   * Build URL for target language
   * @param {string} targetLang - 'ru' or 'en'
   * @returns {string} New URL path
   */
  function buildLangUrl(targetLang) {
    const currentPath = window.location.pathname;
    const currentLang = getCurrentLang();

    if (targetLang === currentLang) {
      return currentPath; // Already on correct version
    }

    let newPath;

    if (targetLang === 'en') {
      // RU → EN: Add /en/ prefix
      if (currentPath === '/' || currentPath === '/index.html') {
        newPath = '/en/';
      } else if (currentPath.endsWith('/')) {
        newPath = '/en' + currentPath;
      } else {
        // Handle /page.html → /en/page.html
        newPath = '/en' + currentPath;
      }
    } else {
      // EN → RU: Remove /en/ prefix
      if (currentPath === '/en/' || currentPath === '/en') {
        newPath = '/';
      } else {
        newPath = currentPath.replace(/^\/en\/?/, '/');
      }
      if (newPath === '') newPath = '/';
    }

    return newPath + window.location.search + window.location.hash;
  }

  // =========================================================================
  // Scroll Position Preservation
  // =========================================================================

  const SCROLL_KEY = 'krot_scroll_position';

  /**
   * Save current scroll position before language switch
   */
  function saveScrollPosition() {
    try {
      const scrollData = {
        y: window.scrollY,
        timestamp: Date.now()
      };
      sessionStorage.setItem(SCROLL_KEY, JSON.stringify(scrollData));
    } catch (e) {
      // Silently fail
    }
  }

  /**
   * Restore scroll position after page load (if recently saved)
   * Also handles smooth transition overlay fade-out
   */
  function restoreScrollPosition() {
    try {
      const data = sessionStorage.getItem(SCROLL_KEY);
      if (!data) return;

      const scrollData = JSON.parse(data);
      // Only restore if saved within last 5 seconds (recent language switch)
      const isRecentSwitch = Date.now() - scrollData.timestamp < 5000;

      if (isRecentSwitch) {
        // Create overlay immediately (visible from start for seamless transition)
        const overlay = document.createElement('div');
        overlay.className = 'lang-transition-overlay active';
        document.body.appendChild(overlay);

        const doRestoreAndFade = () => {
          // Restore scroll position instantly
          window.scrollTo({ top: scrollData.y, behavior: 'instant' });

          // Fade out overlay
          requestAnimationFrame(() => {
            overlay.classList.add('fade-in');
            overlay.classList.remove('active');

            // Remove overlay after transition
            setTimeout(() => {
              if (overlay.parentNode) {
                overlay.parentNode.removeChild(overlay);
              }
            }, 300);
          });
        };

        // Wait for page to fully render
        if (document.readyState === 'complete') {
          setTimeout(doRestoreAndFade, 50);
        } else {
          window.addEventListener('load', () => {
            setTimeout(doRestoreAndFade, 50);
          }, { once: true });
        }
      }
      // Clear after use
      sessionStorage.removeItem(SCROLL_KEY);
    } catch (e) {
      // Silently fail
    }
  }

  /**
   * Navigate to different language version with smooth transition
   * @param {string} lang
   */
  function switchToLang(lang) {
    saveLang(lang);
    saveScrollPosition();
    const newUrl = buildLangUrl(lang);

    if (newUrl !== window.location.pathname + window.location.search + window.location.hash) {
      // Create and show transition overlay for smooth fade
      const overlay = document.createElement('div');
      overlay.className = 'lang-transition-overlay';
      document.body.appendChild(overlay);

      // Trigger fade-in
      requestAnimationFrame(() => {
        overlay.classList.add('active');
      });

      // Navigate after fade completes
      setTimeout(() => {
        window.location.href = newUrl;
      }, 250);
    }
  }

  // =========================================================================
  // UI: Language Switcher Button
  // =========================================================================

  /**
   * Initialize language switcher buttons (desktop & mobile)
   */
  function initLangSwitcher() {
    const currentLang = getCurrentLang();

    // Handle .lang-switch buttons (old style)
    const switchers = document.querySelectorAll('.lang-switch');
    switchers.forEach(switcher => {
      const currentLabel = switcher.querySelector('.lang-current');
      const targetLabel = switcher.querySelector('.lang-target');

      if (currentLabel) {
        currentLabel.textContent = currentLang.toUpperCase();
      }
      if (targetLabel) {
        targetLabel.textContent = currentLang === 'ru' ? 'EN' : 'RU';
      }

      switcher.addEventListener('click', (e) => {
        e.preventDefault();
        const targetLang = currentLang === 'ru' ? 'en' : 'ru';
        switchToLang(targetLang);
      });
    });

    // Handle .lang-toggle-option links (new style toggle)
    // Intercept clicks to save scroll position before navigation
    const langToggleLinks = document.querySelectorAll('.lang-toggle-option[href], .mobile-lang-btn[href]');
    langToggleLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const href = link.getAttribute('href');
        const targetLang = (href.includes('/en/') || href === '/en/' || href.endsWith('/en/')) ? 'en' : 'ru';
        switchToLang(targetLang);
      });
    });
  }

  // =========================================================================
  // UI: Language Toggle Tooltips
  // =========================================================================

  /**
   * Initialize tooltips on language toggle elements
   */
  function initLangTooltips() {
    const currentLang = getCurrentLang();

    // Desktop toggle tooltip
    const langToggle = document.querySelector('.lang-toggle');
    if (langToggle) {
      const tooltipText = currentLang === 'ru'
        ? 'Switch language'
        : 'Сменить язык';

      langToggle.setAttribute('title', tooltipText);

      // If Bootstrap tooltips are available, initialize them
      if (typeof bootstrap !== 'undefined' && bootstrap.Tooltip) {
        new bootstrap.Tooltip(langToggle, {
          placement: 'bottom',
          trigger: 'hover'
        });
      }
    }

    // Mobile language button tooltip
    const mobileLangBtn = document.querySelector('.mobile-lang-btn');
    if (mobileLangBtn) {
      const tooltipText = currentLang === 'ru'
        ? 'Switch to English'
        : 'Перейти на русский';

      mobileLangBtn.setAttribute('title', tooltipText);
    }
  }

  // =========================================================================
  // UI: Language Suggestion Banner
  // =========================================================================

  /**
   * Create and show language suggestion banner (bidirectional)
   */
  function showLanguageBanner() {
    // Don't show if already dismissed or preference saved
    if (isBannerDismissed() || getSavedLang()) {
      return;
    }

    const currentLang = getCurrentLang();
    let targetLang, bannerContent;

    // Determine direction: RU→EN or EN→RU
    if (currentLang === 'ru' && shouldSuggestEnglish()) {
      targetLang = 'en';
      bannerContent = {
        title: 'View this page in English?',
        subtitle: 'Your browser language suggests you might prefer English',
        accept: 'Switch to English',
        dismiss: 'Stay in Russian'
      };
    } else if (currentLang === 'en' && shouldSuggestRussian()) {
      targetLang = 'ru';
      bannerContent = {
        title: 'Продолжить на русском?',
        subtitle: 'Язык вашего браузера — русский',
        accept: 'Перейти на русский',
        dismiss: 'Stay in English'
      };
    } else {
      return; // No suggestion needed
    }

    const banner = document.createElement('div');
    banner.className = 'lang-banner';
    banner.setAttribute('role', 'alert');
    banner.innerHTML = `
      <div class="lang-banner-content">
        <button type="button" class="lang-banner-close" aria-label="Close">
          <i class="bi bi-x-lg" aria-hidden="true"></i>
        </button>
        <div class="lang-banner-header">
          <div class="lang-banner-icon">
            <i class="bi bi-translate" aria-hidden="true"></i>
          </div>
          <div class="lang-banner-text">
            <span class="lang-banner-title">${bannerContent.title}</span>
            <span class="lang-banner-subtitle">${bannerContent.subtitle}</span>
          </div>
        </div>
        <div class="lang-banner-actions">
          <button type="button" class="btn btn-primary rounded-pill lang-banner-accept">
            ${bannerContent.accept}
          </button>
          <button type="button" class="btn btn-outline-secondary rounded-pill lang-banner-dismiss">
            ${bannerContent.dismiss}
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(banner);

    // Trigger entrance animation
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        banner.classList.add('show');
      });
    });

    // Event: Switch language
    banner.querySelector('.lang-banner-accept').addEventListener('click', () => {
      closeBanner(banner);
      switchToLang(targetLang);
    });

    // Event: Stay on current
    banner.querySelector('.lang-banner-dismiss').addEventListener('click', () => {
      closeBanner(banner);
      saveLang(currentLang);
      dismissBanner();
    });

    // Event: Close button (X)
    banner.querySelector('.lang-banner-close').addEventListener('click', () => {
      closeBanner(banner);
      dismissBanner();
    });

    // Auto-hide after timeout
    setTimeout(() => {
      if (banner.parentNode) {
        closeBanner(banner);
        dismissBanner();
      }
    }, CONFIG.bannerAutoHide);
  }

  /**
   * Close banner with animation
   * @param {HTMLElement} banner
   */
  function closeBanner(banner) {
    banner.classList.remove('show');
    banner.classList.add('hiding');

    banner.addEventListener('transitionend', () => {
      if (banner.parentNode) {
        banner.parentNode.removeChild(banner);
      }
    }, { once: true });
  }

  // =========================================================================
  // Initialization
  // =========================================================================

  /**
   * Main initialization
   */
  function init() {
    const currentLang = getCurrentLang();
    const savedLang = getSavedLang();

    // Restore scroll position if coming from language switch
    restoreScrollPosition();

    // If user has saved preference but landed on different version (e.g., shared link)
    // Don't auto-redirect — just update preference to match current page
    if (savedLang && savedLang !== currentLang) {
      saveLang(currentLang);
    }

    // Initialize switcher buttons and tooltips
    initLangSwitcher();
    initLangTooltips();

    // Show language banner for first-time visitors if browser language doesn't match page language
    // Works both ways: RU page → suggest EN, EN page → suggest RU
    if (!savedLang) {
      const shouldShowBanner =
        (currentLang === 'ru' && shouldSuggestEnglish()) ||
        (currentLang === 'en' && shouldSuggestRussian());

      if (shouldShowBanner) {
        setTimeout(() => {
          showLanguageBanner();
        }, CONFIG.bannerDelay);
      } else {
        // Browser language matches page language — save preference silently
        saveLang(currentLang);
      }
    }
  }

  // =========================================================================
  // DOM Ready
  // =========================================================================

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Expose public API for external use if needed
  window.KROT_i18n = {
    getCurrentLang,
    getSavedLang,
    switchToLang
  };

})();
