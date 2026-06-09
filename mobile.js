/**
 * Threadora — Mobile UX enhancements
 */
const ThreadoraMobile = (function () {
  let wakeLock = null;
  let deferredPrompt = null;

  function init() {
    document.documentElement.style.overflowX = 'hidden';
    preventDoubleTapZoom();
    initMoreMenu();
    initSafeAreas();
    handleResize();
    initPWA();
    window.addEventListener('resize', debounce(handleResize, 150));
    window.addEventListener('orientationchange', () => setTimeout(handleResize, 200));
  }

  function initPWA() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./service-worker.js').catch(err => console.log('SW registration failed:', err));
      });
    }

    const installBtn = document.getElementById('btn-install');
    const popup = document.getElementById('pwa-install-popup');
    const popupInstallBtn = document.getElementById('btn-pwa-install');
    const popupLaterBtn = document.getElementById('btn-pwa-later');
    
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;

    // Check if user has dismissed the install prompt
    const dismissedKey = 'threadora_install_dismissed';
    const wasDismissed = localStorage.getItem(dismissedKey);

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
      
      // Show header button
      if (installBtn && !isStandalone) {
        installBtn.classList.remove('hidden');
      }

      // Show popup after a short delay if not dismissed
      if (popup && !isStandalone && !wasDismissed) {
        setTimeout(() => {
          popup.classList.remove('hidden');
        }, 2000);
      }
    });

    async function triggerInstall() {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
          installBtn?.classList.add('hidden');
          popup?.classList.add('hidden');
        }
        deferredPrompt = null;
      }
    }

    installBtn?.addEventListener('click', triggerInstall);
    popupInstallBtn?.addEventListener('click', triggerInstall);

    popupLaterBtn?.addEventListener('click', () => {
      popup?.classList.add('hidden');
      localStorage.setItem(dismissedKey, 'true');
    });

    window.addEventListener('appinstalled', () => {
      installBtn?.classList.add('hidden');
      popup?.classList.add('hidden');
      deferredPrompt = null;
      localStorage.removeItem(dismissedKey);
      ThreadoraApp?.showToast('Threadora installed! 🧶');
    });

    // Fallback: Show install prompt if beforeinstallprompt doesn't fire after 3 seconds
    // and we're not in standalone mode and not previously dismissed
    if (!isStandalone && !wasDismissed && !deferredPrompt) {
      setTimeout(() => {
        if (!deferredPrompt && popup && popup.classList.contains('hidden')) {
          // Show fallback popup with manual install instructions
          const popupContent = popup.querySelector('.pwa-popup-content');
          if (popupContent) {
            const actions = popup.querySelector('.pwa-popup-actions');
            if (actions) {
              actions.innerHTML = `
                <p style="font-size:0.85rem;color:var(--text);margin-bottom:12px">
                  To install: Tap the <strong>Share</strong> button in your browser, then select <strong>Add to Home Screen</strong>.
                </p>
                <button type="button" id="btn-pwa-later" class="btn btn-ghost btn-block">Maybe Later</button>
              `;
              document.getElementById('btn-pwa-later')?.addEventListener('click', () => {
                popup?.classList.add('hidden');
                localStorage.setItem(dismissedKey, 'true');
              });
            }
          }
          popup.classList.remove('hidden');
        }
      }, 3000);
    }
  }

  function debounce(fn, ms) {
    let t;
    return function (...args) {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, args), ms);
    };
  }

  function preventDoubleTapZoom() {
    let lastTouch = 0;
    document.addEventListener('touchend', (e) => {
      const now = Date.now();
      if (now - lastTouch < 300) {
        const target = e.target;
        if (target.closest('.btn, .nav-item, .filter-chip, .item-card, #stitch-plus')) {
          e.preventDefault();
        }
      }
      lastTouch = now;
    }, { passive: false });
  }

  function initMoreMenu() {
    const btn = document.getElementById('nav-more-btn');
    const menu = document.getElementById('more-menu');
    const backdrop = menu?.querySelector('.more-menu-backdrop');
    const closeBtn = menu?.querySelector('.more-close');

    function open() {
      menu?.classList.remove('hidden');
      btn?.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    }

    function close() {
      menu?.classList.add('hidden');
      btn?.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }

    btn?.addEventListener('click', open);
    backdrop?.addEventListener('click', close);
    closeBtn?.addEventListener('click', close);

    menu?.querySelectorAll('.more-item').forEach((item) => {
      item.addEventListener('click', () => {
        const nav = item.dataset.nav;
        close();
        if (nav) ThreadoraApp?.navigate?.(nav);
      });
    });
  }

  function initSafeAreas() {
    const test = getComputedStyle(document.documentElement).getPropertyValue('--safe-bottom');
    if (!test) {
      document.documentElement.style.setProperty('--safe-bottom', '0px');
    }
  }

  function handleResize() {
    const vw = window.innerWidth;
    document.documentElement.setAttribute('data-viewport', vw < 480 ? 'mobile' : vw < 768 ? 'tablet' : 'desktop');
  }

  async function requestWakeLock() {
    if (!('wakeLock' in navigator)) return false;
    try {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
      return true;
    } catch {
      return false;
    }
  }

  async function releaseWakeLock() {
    if (wakeLock) {
      try { await wakeLock.release(); } catch { /* ignore */ }
      wakeLock = null;
    }
  }

  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState === 'visible' && ThreadoraCraftMode?.isActive?.()) {
      await requestWakeLock();
    }
  });

  return {
    init,
    requestWakeLock,
    releaseWakeLock
  };
})();
