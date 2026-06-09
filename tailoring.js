
/**
 * Threadora — Sewing & Tailoring Academy
 */
const ThreadoraTailoring = (function () {
  const sections = [
    { id: 'hand-sewing', name: 'Hand Sewing', emoji: '🪡' },
    { id: 'machine-sewing', name: 'Machine Sewing', emoji: '🧵' },
    { id: 'tailoring', name: 'Tailoring', emoji: '👗' },
    { id: 'clothing-repair', name: 'Clothing Repair', emoji: '🔧' }
  ];

  const projects = [
    { name: 'Fix Jeans', emoji: '👖', patternId: 'fix-jeans' },
    { name: 'Shorten Sleeves', emoji: '👔', patternId: 'hem-pants' },
    { name: 'Add Zipper', emoji: '🤐', patternId: 'hem-pants' },
    { name: 'Hem Pants', emoji: '👗', patternId: 'hem-pants' },
    { name: 'Make Tote Bag', emoji: '👜', patternId: 'tote-bag' }
  ];

  const faqs = [
    { q: 'How do I fix a hole in my jeans?', a: 'Trim frayed threads, apply an iron-on or fabric patch inside the leg, and whip-stitch around the edge with strong denim thread. For visible style, try decorative sashiko stitching on the outside.' },
    { q: 'My button fell off — what thread do I use?', a: 'Use doubled all-purpose thread or button thread. Secure with 4-hole cross pattern and wrap the shank under the button before finishing.' },
    { q: 'Can I shorten sleeves without a machine?', a: 'Yes! Press the new fold with an iron, pin evenly, and use a slip stitch or blind hem stitch by hand.' },
    { q: 'Zipper stuck or separated?', a: 'Rub candle wax or soap on teeth. If slider came off, remove bottom stop, rethread both sides evenly, replace stop with needle and thread.' }
  ];

  function render(root) {
    if (!root) return;

    root.innerHTML = `
      <div class="card" style="background:linear-gradient(135deg,var(--lavender),var(--cream))">
        <h2 style="font-family:var(--font-heading)">👗 Sewing & Tailoring Academy</h2>
        <p style="margin-top:8px">Fix, alter, and create with confidence</p>
      </div>
      <h3 class="section-title">Learning Paths</h3>
      <div class="grid-2">
        ${sections.map((s) => `
          <button type="button" class="more-item" data-learn-cat="${s.id}" style="width:100%">${s.emoji} ${s.name}</button>
        `).join('')}
      </div>
      <h3 class="section-title">Projects</h3>
      <div class="grid-auto">
        ${projects.map((p) => `
          <article class="item-card" data-pattern="${p.patternId}">
            <div class="item-card-visual">${p.emoji}</div>
            <div class="item-card-body"><h3>${p.name}</h3></div>
          </article>`).join('')}
      </div>
      <h3 class="section-title">How do I fix my clothing?</h3>
      <div class="repair-faq">
        ${faqs.map((f) => `<details><summary>${f.q}</summary><p>${f.a}</p></details>`).join('')}
      </div>`;

    root.querySelectorAll('[data-learn-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ThreadoraLearning.setActiveCategory(btn.dataset.learnCat);
        ThreadoraApp.navigate('learn');
      });
    });

    root.querySelectorAll('[data-pattern]').forEach((card) => {
      card.addEventListener('click', () => ThreadoraProjects.openPattern(card.dataset.pattern));
    });
  }

  return { render };
})();
df174df857e2f7c611ffee223659f82a230b668b
