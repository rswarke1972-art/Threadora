
/**
 * Threadora — Firebase initialization & data layer with localStorage fallback
 */
const ThreadoraFirebase = (function () {
  const STORAGE_PREFIX = 'threadora_';

  const firebaseConfig = {
    apiKey: 'YOUR_API_KEY',
    authDomain: 'YOUR_PROJECT.firebaseapp.com',
    projectId: 'YOUR_PROJECT_ID',
    storageBucket: 'YOUR_PROJECT.appspot.com',
    messagingSenderId: 'YOUR_SENDER_ID',
    appId: 'YOUR_APP_ID'
  };

  let app = null;
  let auth = null;
  let db = null;
  let useFirebase = false;

  function isConfigured() {
    return firebaseConfig.apiKey && firebaseConfig.apiKey !== 'YOUR_API_KEY';
  }

  function init() {
    if (typeof firebase === 'undefined' || !isConfigured()) {
      console.info('Threadora: Using localStorage (configure firebase.js for cloud sync)');
      return false;
    }
    try {
      if (!firebase.apps.length) {
        app = firebase.initializeApp(firebaseConfig);
      } else {
        app = firebase.app();
      }
      auth = firebase.auth();
      db = firebase.firestore();
      db.enablePersistence({ synchronizeTabs: true }).catch((err) => {
        console.warn('Firebase persistence error:', err.code);
      });
      useFirebase = true;
      return true;
    } catch (e) {
      console.warn('Threadora Firebase init failed:', e.message);
      return false;
    }
  }

  function storageKey(key, uid) {
    return STORAGE_PREFIX + (uid || 'guest') + '_' + key;
  }

  function getLocal(key, uid) {
    try {
      const raw = localStorage.getItem(storageKey(key, uid));
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function setLocal(key, data, uid) {
    try {
      localStorage.setItem(storageKey(key, uid), JSON.stringify(data));
      return true;
    } catch (e) {
      console.warn('localStorage save failed:', e);
      return false;
    }
  }

  async function loadUserData(uid, key) {
    if (useFirebase && db && uid) {
      try {
        const doc = await db.collection('users').doc(uid).get();
        if (doc.exists) {
          const data = doc.data();
          if (data[key] !== undefined) {
            setLocal(key, data[key], uid);
            return data[key];
          }
        }
      } catch (e) {
        console.warn('Firestore load failed, using local:', e.message);
      }
    }
    return getLocal(key, uid) || getDefaultData(key);
  }

  async function saveUserData(uid, key, value) {
    setLocal(key, value, uid);
    if (useFirebase && db && uid) {
      try {
        await db.collection('users').doc(uid).set(
          { [key]: value, updatedAt: firebase.firestore.FieldValue.serverTimestamp() },
          { merge: true }
        );
      } catch (e) {
        console.warn('Firestore save failed:', e.message);
      }
    }
    return true;
  }

  async function loadAllUserData(uid) {
    const keys = ['profile', 'progress', 'projects', 'checklist', 'achievements', 'gallery', 'settings', 'streak'];
    const result = {};
    for (const key of keys) {
      result[key] = await loadUserData(uid, key);
    }
    return result;
  }

  async function saveAllUserData(uid, data) {
    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined) await saveUserData(uid, key, value);
    }
  }

  function getDefaultData(key) {
    const defaults = {
      profile: { displayName: 'Guest Crafter', guest: true },
      progress: {
        skills: {
          crochet: 15, knitting: 5, amigurumi: 10, 'loom-knitting': 0,
          macrame: 8, embroidery: 12, 'cross-stitch': 0, 'hand-sewing': 5,
          'machine-sewing': 0, tailoring: 3, 'clothing-repair': 2
        },
        lessons: {},
        weakAreas: ['French Knot', 'Magic Ring', 'Cable Knitting'],
        stitchesViewed: [],
        patternsSaved: []
      },
      projects: [
        { id: 'teddy-bear', name: 'Teddy Bear', emoji: '🐻', progress: 72 },
        { id: 'winter-scarf', name: 'Winter Scarf', emoji: '🧣', progress: 34 },
        { id: 'sunflower-bouquet', name: 'Flower Bouquet', emoji: '🌻', progress: 90 }
      ],
      checklist: [
        { id: 'plan-1', text: '🧶 Practice Granny Square', done: false },
        { id: 'plan-2', text: '🪡 Learn Satin Stitch', done: false },
        { id: 'plan-3', text: '🐻 Finish Teddy Bear Arm', done: false },
        { id: 'plan-4', text: '👗 Tailor Shirt Sleeve', done: false }
      ],
      achievements: { unlocked: [], points: 0 },
      gallery: [],
      settings: { voiceMode: false, keepAwake: true },
      streak: { count: 14, lastDate: new Date().toISOString().slice(0, 10) }
    };
    return defaults[key] !== undefined ? JSON.parse(JSON.stringify(defaults[key])) : null;
  }

  async function fetchJSON(path) {
    const res = await fetch(path);
    if (!res.ok) throw new Error('Failed to load ' + path);
    return res.json();
  }

  return {
    init,
    isConfigured,
    useFirebase: () => useFirebase,
    get auth() { return auth; },
    get db() { return db; },
    getLocal,
    setLocal,
    loadUserData,
    saveUserData,
    loadAllUserData,
    saveAllUserData,
    getDefaultData,
    fetchJSON
  };
})();
df174df857e2f7c611ffee223659f82a230b668b
