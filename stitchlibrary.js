/**
 * Threadora — Interactive Stitch Library
 */
const ThreadoraStitchLibrary = (function () {
  let stitches = [];
  let filter = 'all';
  let searchQuery = '';

  async function init() {
    const data = await ThreadoraFirebase.fetchJSON('data/stitches.json');
    stitches = data.stitches;
    window.__stitchesData = stitches;
  }

  function filterStitches() {
    return stitches.filter((s) => {
      const matchCat = filter === 'all' || s.category === filter;
      const q = searchQuery.toLowerCase();
      const matchSearch = !q || s.name.toLowerCase().includes(q) || s.category.includes(q) || s.id.includes(q);
      return matchCat && matchSearch;
    });
  }

  function render(root) {
    if (!root) return;

    const cats = ['all', 'crochet', 'knitting', 'embroidery', 'macrame'];
    const catLabels = { all: 'All', crochet: 'Crochet', knitting: 'Knitting', embroidery: 'Embroidery', macrame: 'Macramé' };

    const chips = cats.map((c) => `
      <button type="button" class="filter-chip ${filter === c ? 'active' : ''}" data-filter="${c}">${catLabels[c]}</button>`).join('');

    const list = filterStitches();
    const cards = list.map((s) => `
      <article class="item-card" data-stitch="${s.id}">
        ${s.video ? `
        <div class="item-card-visual" style="padding:0;overflow:hidden">
          <video muted loop playsinline preload="metadata" style="width:100%;height:100%;object-fit:cover;display:block">
            <source src="${s.video}" type="video/mp4">
          </video>
        </div>
        ` : `
        <div class="item-card-visual">${s.emoji}</div>
        `}
        <div class="item-card-body">
          <h3>${ThreadoraGlossary.highlightText(s.name, searchQuery)}</h3>
          <div class="item-meta">
            <span class="badge badge-${s.difficulty}">${s.difficulty}</span>
            <span>${ThreadoraGlossary.highlightText(s.category, searchQuery)}</span>
          </div>
        </div>
      </article>`).join('');

    root.innerHTML = `
      <div class="search-bar">
        <input type="search" id="stitch-search" placeholder="Search stitches… e.g. magic ring" value="${searchQuery}" autocomplete="off">
      </div>
      <div class="filter-row">${chips}</div>
      <div class="grid-auto">${cards || '<p>No stitches found.</p>'}</div>`;

    root.querySelector('#stitch-search')?.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      render(root);
    });

    root.querySelectorAll('.filter-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        filter = chip.dataset.filter;
        render(root);
      });
    });

    root.querySelectorAll('.item-card').forEach((card) => {
      const video = card.querySelector('video');
      if (video) {
        card.addEventListener('mouseenter', () => {
          video.play().catch(() => {});
        });
        card.addEventListener('mouseleave', () => {
          video.pause();
          video.currentTime = 0;
        });
      }
      card.addEventListener('click', () => openDetail(card.dataset.stitch));
    });
  }

  function openDetail(id) {
    const stitch = stitches.find((s) => s.id === id);
    if (!stitch) return;

    ThreadoraProgress.markStitchViewed(id);
    ThreadoraProgress.save(ThreadoraAuth.getUid());

    const root = document.getElementById('stitch-detail-root');
    if (!root) return;

    const steps = stitch.steps.map((s) => `<li>${s}</li>`).join('');
    const mistakes = stitch.mistakes.map((m) => `<li>${m}</li>`).join('');
    const tips = stitch.tips.map((t) => `<li>${t}</li>`).join('');
    const materials = stitch.materials.map((m) => `<li>${m}</li>`).join('');

    root.innerHTML = `
      <div class="back-bar">
        <button type="button" class="btn btn-ghost" id="stitch-back">← Back to Library</button>
      </div>
      <div class="stitch-detail-header">
        <h1>${stitch.emoji} ${stitch.name}</h1>
        <div class="item-meta" style="margin-top:8px">
          <span class="badge badge-${stitch.difficulty}">${stitch.difficulty}</span>
          <span>${stitch.category}</span>
        </div>
      </div>
      ${stitch.video ? `
      <div class="card" style="padding:0;overflow:hidden;border-radius:var(--radius-md);margin-bottom:16px">
        <video controls style="width:100%;max-height:300px;display:block">
          <source src="${stitch.video}" type="video/mp4">
          Your browser does not support the video tag.
        </video>
      </div>
      ` : `
      <div class="stitch-animation" aria-hidden="true">${stitch.emoji}</div>
      `}
      <div class="card">
        <h3 class="card-title">Step-by-Step</h3>
        <ol class="step-list">${steps}</ol>
      </div>
      <div class="card mistakes-box">
        <h4>Common Mistakes</h4>
        <ul>${mistakes}</ul>
      </div>
      <div class="card tips-box">
        <h4>Beginner Tips</h4>
        <ul>${tips}</ul>
      </div>
      <div class="card">
        <h4 class="card-title">Materials Needed</h4>
        <ul>${materials}</ul>
      </div>
      <button type="button" class="btn btn-primary btn-block" id="stitch-craft-mode">📱 Open in Craft Mode</button>`;

    document.getElementById('stitch-back')?.addEventListener('click', () => ThreadoraApp.navigate('stitches'));
    document.getElementById('stitch-craft-mode')?.addEventListener('click', () => {
      ThreadoraCraftMode.startTutorial(stitch.name, stitch.steps, stitch.id);
      ThreadoraApp.navigate('craftmode');
    });

    ThreadoraApp.navigate('stitch-detail');
  }

  return { init, render, openDetail, getStitches: () => stitches };
})();
