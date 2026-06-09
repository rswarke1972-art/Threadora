
/**
 * Threadora — Embroidery section (integrated with stitch library)
 */
const ThreadoraEmbroidery = (function () {
  const featured = ['satin-stitch', 'stem-stitch', 'french-knot', 'lazy-daisy'];

  function render(root) {
    if (!root) return;
    const stitches = (window.__stitchesData || []).filter((s) => s.category === 'embroidery');

    root.innerHTML = `
      <div class="card" style="text-align:center;padding:32px">
        <span style="font-size:3rem">🌸</span>
        <h2 style="font-family:var(--font-heading);margin-top:12px">Embroidery Studio</h2>
        <p style="color:var(--text-light);margin-top:8px">Master beautiful surface stitches</p>
      </div>
      <h3 class="section-title">Featured Stitches</h3>
      <div class="grid-auto">
        ${stitches.map((s) => `
          <article class="item-card" data-stitch="${s.id}">
            <div class="item-card-visual">${s.emoji}</div>
            <div class="item-card-body"><h3>${s.name}</h3></div>
          </article>`).join('')}
      </div>
      <button type="button" class="btn btn-primary btn-block" id="goto-stitches" style="margin-top:16px">Browse Full Stitch Library</button>`;

    root.querySelectorAll('[data-stitch]').forEach((card) => {
      card.addEventListener('click', () => ThreadoraStitchLibrary.openDetail(card.dataset.stitch));
    });
    root.querySelector('#goto-stitches')?.addEventListener('click', () => ThreadoraApp.navigate('stitches'));
  }

  return { render, featured };
})();
df174df857e2f7c611ffee223659f82a230b668b
