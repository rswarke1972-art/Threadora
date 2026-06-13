/**
 * Threadora — Pattern Library
 */
const ThreadoraPatterns = (function () {
  let patterns = [];
  let difficultyFilter = 'all';
  let categoryFilter = 'all';
  let timeFilter = 'all';
  let searchQuery = '';

  async function init() {
    const data = await ThreadoraFirebase.fetchJSON('data/patterns.json');
    patterns = data.patterns;
    window.__patternsData = patterns;
  }

  function filterPatterns() {
    return patterns.filter((p) => {
      if (difficultyFilter !== 'all' && p.difficulty !== difficultyFilter) return false;
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (timeFilter !== 'all' && p.time !== timeFilter) return false;
      const q = searchQuery.toLowerCase();
      if (q && !p.name.toLowerCase().includes(q) && !p.tags?.some((t) => t.includes(q))) return false;
      return true;
    });
  }

  function render(root) {
    if (!root) return;

    root.innerHTML = `
      <div class="search-bar">
        <input type="search" id="pattern-search" placeholder="Search patterns… teddy, scarf" value="${searchQuery}">
      </div>
      <div class="filter-row" id="pattern-diff-filters">
        <button class="filter-chip active" data-diff="all">All Levels</button>
        <button class="filter-chip" data-diff="beginner">Beginner</button>
        <button class="filter-chip" data-diff="intermediate">Intermediate</button>
        <button class="filter-chip" data-diff="advanced">Advanced</button>
      </div>
      <div class="filter-row" id="pattern-cat-filters">
        <button class="filter-chip active" data-cat="all">All</button>
        <button class="filter-chip" data-cat="toys">Plushies</button>
        <button class="filter-chip" data-cat="accessories">Accessories</button>
        <button class="filter-chip" data-cat="decor">Decor</button>
        <button class="filter-chip" data-cat="gifts">Gifts</button>
      </div>
      <div class="grid-auto" id="pattern-grid"></div>`;

    function updateGrid() {
      const grid = root.querySelector('#pattern-grid');
      const list = filterPatterns();
      const progress = window.ThreadoraProgress ? ThreadoraProgress.getData() : null;
      const amigurumiSkill = progress?.skills?.amigurumi || 0;

      grid.innerHTML = list.map((p) => {
        // Simple mock unlock logic: advanced patterns require at least skill level 30
        const isLocked = p.difficulty === 'advanced' && amigurumiSkill < 30;
        
        return `
        <article class="item-card ${isLocked ? 'locked' : ''}" data-pattern="${p.id}" ${isLocked ? 'style="opacity:0.6"' : ''}>
          ${isLocked ? `
          <div class="item-card-visual">🔒</div>
          ` : p.video ? `
          <div class="item-card-visual" style="padding:0;overflow:hidden">
            <video muted loop playsinline preload="metadata" style="width:100%;height:100%;object-fit:cover;display:block">
              <source src="${p.video}" type="video/mp4">
            </video>
          </div>
          ` : `
          <div class="item-card-visual">${p.emoji}</div>
          `}
          <div class="item-card-body">
            <h3>${window.ThreadoraGlossary ? ThreadoraGlossary.highlightText(p.name, searchQuery) : p.name}</h3>
            <div class="item-meta">
              <span class="badge badge-${p.difficulty}">${p.difficulty}</span>
              <span>${p.time}</span>
            </div>
            ${isLocked ? '<p style="color:red;font-size:0.8rem;margin-top:4px">Reach Amigurumi Skill 30 to unlock</p>' : ''}
          </div>
        </article>`;
      }).join('') || '<p>No patterns match your filters.</p>';

      grid.querySelectorAll('.item-card:not(.locked)').forEach((card) => {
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
        card.addEventListener('click', () => ThreadoraProjects.openPattern(card.dataset.pattern));
      });
      grid.querySelectorAll('.item-card.locked').forEach((card) => {
        card.addEventListener('click', () => ThreadoraApp.showToast('This pattern is locked. Keep practicing!'));
      });
    }

    root.querySelector('#pattern-search')?.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      updateGrid();
    });

    root.querySelectorAll('#pattern-diff-filters .filter-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        root.querySelectorAll('#pattern-diff-filters .filter-chip').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        difficultyFilter = chip.dataset.diff;
        updateGrid();
      });
    });

    root.querySelectorAll('#pattern-cat-filters .filter-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        root.querySelectorAll('#pattern-cat-filters .filter-chip').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        categoryFilter = chip.dataset.cat;
        updateGrid();
      });
    });

    updateGrid();
  }

  function getRecommendations(skill, time, purpose) {
    return patterns.filter((p) => {
      let score = 0;
      if (skill === 'beginner' && p.difficulty === 'beginner') score += 3;
      if (skill === 'intermediate' && p.difficulty !== 'advanced') score += 2;
      if (time === '30 min' && p.time === '30 min') score += 2;
      if (time === '1 hour' && (p.time === '30 min' || p.time === '1 hour')) score += 2;
      if (purpose === 'gift' && (p.category === 'gifts' || p.tags?.includes('gifts'))) score += 3;
      if (purpose === 'decor' && p.category === 'decor') score += 3;
      if (purpose === 'wear' && p.category === 'accessories') score += 2;
      return score > 0;
    }).sort((a, b) => b.difficulty.localeCompare(a.difficulty)).slice(0, 4);
  }

  return { init, render, getPatterns: () => patterns, getRecommendations };
})();
