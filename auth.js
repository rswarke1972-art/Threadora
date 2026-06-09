
/**
 * Threadora — Authentication (Firebase + guest mode)
 */
const ThreadoraAuth = (function () {
  let currentUser = null;
  let isSignUp = false;
  let onAuthChange = null;

  function getUid() {
    if (currentUser && currentUser.uid) return currentUser.uid;
    return 'guest';
  }

  function getUser() {
    return currentUser;
  }

  function isGuest() {
    return !currentUser || currentUser.isGuest;
  }

  async function init(callback) {
    onAuthChange = callback;
    ThreadoraFirebase.init();

    const savedGuest = ThreadoraFirebase.getLocal('guest_session', 'global');
    if (savedGuest && savedGuest.active) {
      currentUser = { uid: 'guest', isGuest: true, displayName: savedGuest.displayName || 'Guest Crafter' };
      if (onAuthChange) onAuthChange(currentUser);
      return;
    }

    const auth = ThreadoraFirebase.auth;
    if (auth) {
      auth.onAuthStateChanged(async (user) => {
        if (user) {
          currentUser = { uid: user.uid, email: user.email, displayName: user.displayName || user.email?.split('@')[0] || 'Crafter', isGuest: false };
        } else {
          currentUser = null;
        }
        if (onAuthChange) onAuthChange(currentUser);
      });
    }
  }

  function continueAsGuest() {
    currentUser = { uid: 'guest', isGuest: true, displayName: 'Guest Crafter' };
    ThreadoraFirebase.setLocal('guest_session', { active: true, displayName: 'Guest Crafter' }, 'global');
    hideOverlay();
    if (onAuthChange) onAuthChange(currentUser);
  }

  function showOverlay() {
    const el = document.getElementById('auth-overlay');
    if (el) {
      el.classList.remove('hidden');
      el.setAttribute('aria-hidden', 'false');
    }
  }

  function hideOverlay() {
    const el = document.getElementById('auth-overlay');
    if (el) {
      el.classList.add('hidden');
      el.setAttribute('aria-hidden', 'true');
    }
  }

  async function signIn(email, password) {
    const auth = ThreadoraFirebase.auth;
    if (!auth) throw new Error('Firebase not configured. Continue as guest or add your config.');
    if (isSignUp) {
      const cred = await auth.createUserWithEmailAndPassword(email, password);
      await cred.user.updateProfile({ displayName: email.split('@')[0] });
      return cred.user;
    }
    const cred = await auth.signInWithEmailAndPassword(email, password);
    return cred.user;
  }

  async function signOut() {
    const auth = ThreadoraFirebase.auth;
    if (auth && !isGuest()) await auth.signOut();
    ThreadoraFirebase.setLocal('guest_session', { active: false }, 'global');
    continueAsGuest();
  }

  function bindUI() {
    const overlay = document.getElementById('auth-overlay');
    const form = document.getElementById('auth-form');
    const toggle = document.getElementById('auth-toggle-mode');
    const guestBtn = document.getElementById('auth-guest');
    const closeBtn = overlay?.querySelector('.auth-close');
    const accountBtn = document.getElementById('btn-auth');
    const errorEl = document.getElementById('auth-error');
    const submitBtn = document.getElementById('auth-submit');

    closeBtn?.addEventListener('click', hideOverlay);
    guestBtn?.addEventListener('click', continueAsGuest);

    accountBtn?.addEventListener('click', () => {
      if (currentUser && !isGuest()) {
        if (confirm('Sign out of Threadora?')) signOut();
      } else {
        showOverlay();
      }
    });

    toggle?.addEventListener('click', () => {
      isSignUp = !isSignUp;
      submitBtn.textContent = isSignUp ? 'Create Account' : 'Sign In';
      toggle.textContent = isSignUp ? 'Sign in instead' : 'Create one';
    });

    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      errorEl?.classList.add('hidden');
      const email = document.getElementById('auth-email').value.trim();
      const password = document.getElementById('auth-password').value;
      try {
        await signIn(email, password);
        hideOverlay();
        ThreadoraApp?.showToast?.('Welcome to Threadora! 🧶');
      } catch (err) {
        if (errorEl) {
          errorEl.textContent = err.message || 'Authentication failed';
          errorEl.classList.remove('hidden');
        }
      }
    });
  }

  return {
    init,
    bindUI,
    getUid,
    getUser,
    isGuest,
    continueAsGuest,
    showOverlay,
    hideOverlay,
    signOut
  };
})();
df174df857e2f7c611ffee223659f82a230b668b
