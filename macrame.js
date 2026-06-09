
/**
 * Threadora — Macramé Studio
 */
const ThreadoraMacrame = (function () {
  const knots = [
    { id: 'square-knot', name: 'Square Knot', emoji: '🪢', status: 'complete' },
    { id: 'spiral-knot', name: 'Spiral Knot', emoji: '🌀', status: 'complete' },
    { id: 'half-hitch', name: 'Half Hitch', emoji: '〰️', status: 'in-progress' },
    { id: 'wall-hanging', name: 'Wall Hanging Project', emoji: '🖼️', status: 'locked' }
  ];

  const projects = [
    { name: 'Wall Decor', emoji: '🖼️', patternId: 'plant-hanger' },
    { name: 'Keychains', emoji: '🔑', patternId: 'plant-hanger' },
    { name: 'Plant Hangers', emoji: '🪴', patternId: 'plant-hanger' },
    { name: 'Bags', emoji: '👜', patternId: 'tote-bag' }
  ];

  function render(root) {
    if (!root) return;

    const knotList = knots.map((k) => {
      const icon = k.status === 'complete' ? '✓' : k.status === 'in-progress' ? '⚠' : '❌';
      const cls = k.status;
      return `
        <li class="lesson-item ${cls}" data-knot="${k.id}">
          <span class="lesson-status">${icon}</span>
          <span>${k.emoji} ${k.name}</span>
          ${k.status !== 'locked' ? '<button type="button" class="btn btn-sm btn-ghost" style="margin-left:auto">Learn</button>' : ''}
        </li>`;
    }).join('');

    const projectCards = projects.map((p) => `
      <article class="item-card" data-pattern="${p.patternId}">
        <div class="item-card-visual">${p.emoji}</div>
        <div class="item-card-body"><h3>${p.name}</h3></div>
      </article>`).join('');

    root.innerHTML = `
      <div class="card">
        <div class="knot-visual">🪢</div>
        <h3 class="card-title" style="text-align:center">Knot Progress</h3>
        <ul class="lesson-list">${knotList}</ul>
      </div>
      <h3 class="section-title">Projects</h3>
      <div class="grid-auto">${projectCards}</div>`;

    root.querySelectorAll('[data-knot]').forEach((li) => {
      li.addEventListener('click', (e) => {
        if (li.classList.contains('locked')) return;
        const id = li.dataset.knot;
        if (id === 'wall-hanging') {
          ThreadoraProjects.openPattern('plant-hanger');
        } else {
          ThreadoraStitchLibrary.openDetail(id);
        }
      });
    });

    root.querySelectorAll('.item-card[data-pattern]').forEach((card) => {
      card.addEventListener('click', () => ThreadoraProjects.openPattern(card.dataset.pattern));
    });
  }

  return { render };
})();
df174df857e2f7c611ffee223659f82a230b668b
