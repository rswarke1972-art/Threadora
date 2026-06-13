/**
 * Threadora — Main Application
 */
const ThreadoraApp = (function () {
  let currentView = 'home';
  let stitchCount = 0;

  const viewRenderers = {
    home: () => ThreadoraDashboard.render(),
    learn: () => ThreadoraLearning.render(document.getElementById('learning-root')),
    stitches: () => ThreadoraStitchLibrary.render(document.getElementById('stitch-library-root')),
    patterns: () => ThreadoraPatterns.render(document.getElementById('patterns-root')),
    amigurumi: () => ThreadoraAmigurumi.render(document.getElementById('amigurumi-root')),
    macrame: () => ThreadoraMacrame.render(document.getElementById('macrame-root')),
    crossstitch: () => ThreadoraCrossStitch.render(document.getElementById('crossstitch-root')),
    tailoring: () => ThreadoraTailoring.render(document.getElementById('tailoring-root')),
    progress: () => ThreadoraProgress.render(document.getElementById('progress-root')),
    achievements: () => ThreadoraAchievements.render(document.getElementById('achievements-root')),
    planner: () => ThreadoraPlanner.render(document.getElementById('planner-root')),
    craftmode: () => ThreadoraCraftMode.render(document.getElementById('craftmode-root')),
    gallery: () => ThreadoraGallery.render(document.getElementById('gallery-root')),
    tools: () => renderTools(),
    stash: () => ThreadoraStash.render(document.getElementById('stash-root')),
    counters: () => ThreadoraCounters.render(document.getElementById('counters-root')),
    settings: () => ThreadoraSettings.render(document.getElementById('settings-root')),
    glossary: () => ThreadoraGlossary.render(document.getElementById('glossary-root'))
  };

  const mainNavViews = ['home', 'learn', 'stitches', 'patterns'];

  function navigate(view) {
    currentView = view;
    document.querySelectorAll('.view').forEach((v) => {
      v.classList.toggle('active', v.dataset.view === view);
    });

    document.querySelectorAll('.bottom-nav .nav-item:not(.nav-more)').forEach((btn) => {
      const isActive = btn.dataset.nav === view;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-current', isActive ? 'page' : null);
    });

    const renderer = viewRenderers[view];
    if (renderer) renderer();

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toast.classList.add('hidden'), 2800);
  }

  function renderPersonalRecommendations() {
    const el = document.getElementById('personal-recommendations');
    if (!el) return;

    const progress = ThreadoraProgress.getData();
    const lessons = progress?.lessons || {};
    const recs = [];

    if (lessons['crochet:chain-stitch'] === 'complete' || lessons['crochet:single-crochet'] === 'complete') {
      recs.push({ text: 'Try Granny Square', action: () => ThreadoraStitchLibrary.openDetail('granny-square') });
    }
    if ((progress?.skills?.embroidery || 0) < 30) {
      recs.push({ text: 'Learn Satin Stitch', action: () => ThreadoraStitchLibrary.openDetail('satin-stitch') });
    }
    if ((progress?.skills?.amigurumi || 0) < 40) {
      recs.push({ text: 'Practice Magic Ring', action: () => ThreadoraStitchLibrary.openDetail('magic-ring') });
    }
    recs.push({ text: 'Browse Pattern Library', action: () => navigate('patterns') });

    el.innerHTML = recs.slice(0, 4).map((r, i) => `
      <button type="button" class="recommendation-item" data-rec="${i}" style="width:100%;border:none;text-align:left">
        <span>✨</span><span>${r.text}</span>
      </button>`).join('');

    el.querySelectorAll('[data-rec]').forEach((btn, i) => {
      btn.addEventListener('click', recs[i].action);
    });
  }

  function renderTools() {
    renderPersonalRecommendations();
  }

  function initYarnCalculator() {
    const form = document.getElementById('yarn-calc-form');
    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const project = document.getElementById('yarn-project').value;
      const size = document.getElementById('yarn-size').value;
      const weight = document.getElementById('yarn-weight').value;

      const base = { scarf: 200, blanket: 800, hat: 100, amigurumi: 50, bag: 300 };
      const sizeMult = { small: 0.7, medium: 1, large: 1.4 };
      const weightMult = { fingering: 0.8, dk: 1, worsted: 1.2, bulky: 1.5 };

      const meters = Math.round(base[project] * sizeMult[size] * weightMult[weight]);
      const skeins = Math.ceil(meters / 200);

      const result = document.getElementById('yarn-result');
      result.classList.remove('hidden');
      result.innerHTML = `Estimated: <strong>${meters}m</strong> (~${skeins} skeins of 200m)`;
    });
  }

  function initStitchCounter() {
    const countEl = document.getElementById('stitch-count');
    const stored = ThreadoraFirebase.getLocal('stitch_counter', ThreadoraAuth.getUid());
    stitchCount = stored?.count || 0;
    if (countEl) countEl.textContent = stitchCount;

    document.getElementById('stitch-plus')?.addEventListener('click', () => {
      stitchCount++;
      if (countEl) countEl.textContent = stitchCount;
      ThreadoraFirebase.setLocal('stitch_counter', { count: stitchCount }, ThreadoraAuth.getUid());
    });

    document.getElementById('stitch-reset')?.addEventListener('click', () => {
      stitchCount = 0;
      if (countEl) countEl.textContent = '0';
      ThreadoraFirebase.setLocal('stitch_counter', { count: 0 }, ThreadoraAuth.getUid());
    });
  }

  function initUnitConverter() {
    const form = document.getElementById('unit-converter-form');
    const fromEl = document.getElementById('convert-from');
    const toEl = document.getElementById('convert-to');
    const valEl = document.getElementById('convert-value');
    const resEl = document.getElementById('convert-result');

    function calculate() {
      const from = fromEl.value;
      const to = toEl.value;
      const val = parseFloat(valEl.value) || 0;

      // Base unit is meters
      const toMeters = { mm: 0.001, cm: 0.01, m: 1, inch: 0.0254, foot: 0.3048, yard: 0.9144 };
      const fromMeters = { mm: 1000, cm: 100, m: 1, inch: 39.3701, foot: 3.28084, yard: 1.09361 };

      const inMeters = val * toMeters[from];
      const result = inMeters * fromMeters[to];
      
      if (resEl) {
        resEl.innerHTML = `<strong>${val}</strong> ${from} = <strong>${result.toFixed(2)}</strong> ${to}`;
      }
    }

    form?.addEventListener('input', calculate);
    calculate();
  }

  function bindNavigation() {
    document.querySelectorAll('[data-nav]').forEach((el) => {
      if (el.classList.contains('nav-more')) return;
      el.addEventListener('click', () => {
        const view = el.dataset.nav;
        if (view) navigate(view);
      });
    });
  }

  async function loadUserData(uid) {
    await ThreadoraProgress.load(uid);
    await ThreadoraDashboard.load(uid);
    await ThreadoraAchievements.load(uid);
    await ThreadoraGallery.load(uid);
    await ThreadoraAmigurumi.load(uid);
    if (window.ThreadoraStash) await ThreadoraStash.load(uid);
    if (window.ThreadoraCounters) await ThreadoraCounters.load(uid);
    if (window.ThreadoraProjects && ThreadoraProjects.load) await ThreadoraProjects.load(uid);
    if (window.ThreadoraSettings) {
      await ThreadoraSettings.load(uid);
      ThreadoraSettings.scheduleReminder();
    }
  }

  async function init() {
    initTheme();
    ThreadoraMobile.init();
    ThreadoraAuth.bindUI();

    try {
      await Promise.all([
        ThreadoraLearning.init(),
        ThreadoraStitchLibrary.init(),
        ThreadoraPatterns.init(),
        ThreadoraAchievements.init()
      ]);
    } catch (e) {
      console.error('Data load error:', e);
      showToast('Some content failed to load. Check your connection.');
    }

    initYarnCalculator();
    initStitchCounter();
    initUnitConverter();
    bindNavigation();

    await ThreadoraAuth.init(async (user) => {
      const uid = user?.uid || 'guest';
      await loadUserData(uid);
      ThreadoraDashboard.render();
      if (!user) {
        setTimeout(() => ThreadoraAuth.showOverlay(), 500);
      } else {
        ThreadoraAuth.hideOverlay();
      }
    });

    navigate('home');
  }

  function initTheme() {
    const saved = localStorage.getItem('threadora_theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = saved === 'dark' || (!saved && prefersDark);
    
    if (isDark) document.documentElement.setAttribute('data-theme', 'dark');
    
    const toggle = document.getElementById('btn-theme-toggle');
    if (toggle) {
      toggle.textContent = isDark ? '☀️ Light Mode' : '🌙 Dark Mode';
      toggle.addEventListener('click', () => {
        const currentlyDark = document.documentElement.getAttribute('data-theme') === 'dark';
        if (currentlyDark) {
          document.documentElement.removeAttribute('data-theme');
          localStorage.setItem('threadora_theme', 'light');
          toggle.textContent = '🌙 Dark Mode';
        } else {
          document.documentElement.setAttribute('data-theme', 'dark');
          localStorage.setItem('threadora_theme', 'dark');
          toggle.textContent = '☀️ Light Mode';
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  return { navigate, showToast };
})();
