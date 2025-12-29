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
   */
  const russianLocales = ['ru', 'uk', 'be', 'kk', 'ky', 'uz', 'tg'];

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

  /**
   * Navigate to different language version
   * @param {string} lang
   */
  function switchToLang(lang) {
    saveLang(lang);
    const newUrl = buildLangUrl(lang);

    if (newUrl !== window.location.pathname + window.location.search + window.location.hash) {
      window.location.href = newUrl;
    }
  }

  // =========================================================================
  // UI: Language Switcher Button
  // =========================================================================

  /**
   * Initialize language switcher buttons (desktop & mobile)
   */
  function initLangSwitcher() {
    const switchers = document.querySelectorAll('.lang-switch');
    const currentLang = getCurrentLang();

    switchers.forEach(switcher => {
      // Update button text to show current language
      const currentLabel = switcher.querySelector('.lang-current');
      const targetLabel = switcher.querySelector('.lang-target');

      if (currentLabel) {
        currentLabel.textContent = currentLang.toUpperCase();
      }
      if (targetLabel) {
        targetLabel.textContent = currentLang === 'ru' ? 'EN' : 'RU';
      }

      // Handle click
      switcher.addEventListener('click', (e) => {
        e.preventDefault();
        const targetLang = currentLang === 'ru' ? 'en' : 'ru';
        switchToLang(targetLang);
      });
    });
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
        title: 'Просмотреть на русском?',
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

    // If user has saved preference and is on wrong version — redirect
    // (This handles deep-linking edge case)
    if (savedLang && savedLang !== currentLang) {
      // Only auto-redirect if user explicitly chose a language before
      // Don't redirect if this is their first visit to a direct /en/ link
      const isDirectEnLink = currentLang === 'en' && !getSavedLang();
      if (!isDirectEnLink) {
        // User has preference but landed on wrong version
        // This could be a bookmark or shared link — don't auto-redirect
        // Just update the preference to match current
        saveLang(currentLang);
      }
    }

    // If user came directly to /en/ — save that preference
    if (currentLang === 'en' && !savedLang) {
      saveLang('en');
    }

    // Initialize switcher buttons
    initLangSwitcher();

    // Show language banner for first-time non-Russian visitors (with delay)
    if (!savedLang && getCurrentLang() === 'ru') {
      setTimeout(() => {
        showLanguageBanner();
      }, CONFIG.bannerDelay);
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
