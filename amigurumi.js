
/**
 * Threadora — Amigurumi Hub
 */
const ThreadoraAmigurumi = (function () {
  const animals = [
    { id: 'teddy-bear', name: 'Bear', emoji: '🐻', difficulty: 'intermediate' },
    { id: 'bunny-plushie', name: 'Bunny', emoji: '🐰', difficulty: 'beginner' },
    { id: 'frog-plush', name: 'Frog', emoji: '🐸', difficulty: 'beginner' },
    { id: 'panda-plush', name: 'Panda', emoji: '🐼', difficulty: 'intermediate' },
    { id: 'cat', name: 'Cat', emoji: '🐱', difficulty: 'beginner', patternId: 'bunny-plushie' }
  ];

  const fantasy = [
    { id: 'dragon-plush', name: 'Dragon', emoji: '🐉', difficulty: 'advanced' },
    { id: 'unicorn-plush', name: 'Unicorn', emoji: '🦄', difficulty: 'intermediate' },
    { id: 'wizard', name: 'Wizard', emoji: '🧙', difficulty: 'intermediate', patternId: 'unicorn-plush' }
  ];

  let savedProgress = {};

  async function load(uid) {
    savedProgress = await ThreadoraFirebase.loadUserData(uid, 'amigurumi') || {};
  }

  async function save(uid) {
    await ThreadoraFirebase.saveUserData(uid, 'amigurumi', savedProgress);
  }

  function renderPlushies(list, title) {
    return `
      <h3 class="section-title">${title}</h3>
      <div class="plushie-grid">
        ${list.map((p) => {
          const prog = savedProgress[p.id]?.progress || 0;
          return `
            <article class="plushie-card" data-id="${p.id}" data-pattern="${p.patternId || p.id}">
              <div class="plushie-emoji">${p.emoji}</div>
              <strong>${p.name}</strong>
              <span class="badge badge-${p.difficulty}">${p.difficulty}</span>
              ${prog > 0 ? `<div class="progress-bar" style="margin-top:8px"><div class="progress-fill" style="width:${prog}%"></div></div>` : ''}
            </article>`;
        }).join('')}
      </div>`;
  }

  function render(root) {
    if (!root) return;

    root.innerHTML = `
      <div class="amigurumi-hero card">
        <h2>🐻 Amigurumi Hub</h2>
        <p style="margin-top:8px;color:var(--text-light)">Cute plushies — save progress on unfinished friends!</p>
      </div>
      <div class="card" id="amigurumi-saved">
        <h3 class="card-title">In Progress</h3>
        <div id="amigurumi-in-progress"></div>
      </div>
      ${renderPlushies(animals, 'Animals')}
      ${renderPlushies(fantasy, 'Fantasy')}
      <h3 class="section-title">Recommended for You</h3>
      <div class="grid-2">
        <div class="item-card" data-pattern="bunny-plushie"><div class="item-card-visual">🐰</div><div class="item-card-body"><h3>Start with Bunny</h3><p class="item-meta">Perfect first plushie</p></div></div>
        <div class="item-card" data-pattern="teddy-bear"><div class="item-card-visual">🐻</div><div class="item-card-body"><h3>Classic Teddy</h3><p class="item-meta">Weekend challenge</p></div></div>
      </div>`;

    const inProg = Object.entries(savedProgress).filter(([, v]) => v.progress > 0 && v.progress < 100);
    const inProgEl = root.querySelector('#amigurumi-in-progress');
    if (inProgEl) {
      inProgEl.innerHTML = inProg.length
        ? inProg.map(([id, v]) => {
            const p = [...animals, ...fantasy].find((x) => x.id === id);
            return p ? `<div class="progress-card"><div class="progress-header"><span>${p.emoji} ${p.name}</span><span>${v.progress}%</span></div><div class="progress-bar"><div class="progress-fill" style="width:${v.progress}%"></div></div></div>` : '';
          }).join('')
        : '<p style="color:var(--text-light)">No plushies in progress — pick one below!</p>';
    }

    root.querySelectorAll('.plushie-card, .item-card[data-pattern]').forEach((card) => {
      card.addEventListener('click', () => {
        const id = card.dataset.id || card.dataset.pattern;
        const patternId = card.dataset.pattern || id;
        if (!savedProgress[id]) savedProgress[id] = { progress: 10 };
        else savedProgress[id].progress = Math.min(100, (savedProgress[id].progress || 0) + 5);
        save(ThreadoraAuth.getUid());
        ThreadoraProjects.openPattern(patternId);
      });
    });
  }

  return { load, save, render };
})();
df174df857e2f7c611ffee223659f82a230b668b
