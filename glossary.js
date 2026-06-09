
/**
 * Threadora — Glossary System
 */
const ThreadoraGlossary = (function () {
  const terms = [
    { term: 'sc', definition: 'Single Crochet', category: 'crochet' },
    { term: 'dc', definition: 'Double Crochet', category: 'crochet' },
    { term: 'inc', definition: 'Increase (two stitches in one space)', category: 'crochet' },
    { term: 'dec', definition: 'Decrease (join two stitches into one)', category: 'crochet' },
    { term: 'yo', definition: 'Yarn Over (wrap yarn over hook/needle)', category: 'crochet' },
    { term: 'k', definition: 'Knit stitch', category: 'knitting' },
    { term: 'p', definition: 'Purl stitch', category: 'knitting' },
    { term: 'k2tog', definition: 'Knit two together (decrease)', category: 'knitting' },
    { term: 'ssk', definition: 'Slip, slip, knit (decrease)', category: 'knitting' },
    { term: 'magic ring', definition: 'Adjustable loop to start amigurumi in the round', category: 'crochet' },
    { term: 'frogging', definition: 'Ripping out stitches to fix a mistake (rip it, rip it = ribbit = frog)', category: 'general' },
    { term: 'wip', definition: 'Work In Progress', category: 'general' },
    { term: 'hfo', definition: 'Half Finished Object', category: 'general' },
    { term: 'fo', definition: 'Finished Object', category: 'general' }
  ];

  let searchQuery = '';
  let categoryFilter = 'all';

  function highlightText(text, query) {
    if (!query) return text;
    const regex = new RegExp(`(${query})`, 'gi');
    return text.replace(regex, '<mark style="background:var(--blush);color:var(--text);padding:0 2px;border-radius:2px">$1</mark>');
  }

  function render(root) {
    if (!root) return;

    const filtered = terms.filter(t => {
      const matchCat = categoryFilter === 'all' || t.category === categoryFilter;
      const matchSearch = !searchQuery || t.term.toLowerCase().includes(searchQuery.toLowerCase()) || t.definition.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });

    const categories = ['all', 'crochet', 'knitting', 'general'];
    const chips = categories.map(c => `
      <button type="button" class="filter-chip ${categoryFilter === c ? 'active' : ''}" data-cat="${c}">${c.charAt(0).toUpperCase() + c.slice(1)}</button>
    `).join('');

    root.innerHTML = `
      <div class="search-bar">
        <input type="search" id="glossary-search" placeholder="Search abbreviation or term..." value="${searchQuery}">
      </div>
      <div class="filter-row">${chips}</div>
      <div class="grid-2">
        ${filtered.map(t => `
          <div class="card item-card" style="padding:16px">
            <h3 style="margin-bottom:4px;color:var(--brown)">${highlightText(t.term, searchQuery)}</h3>
            <p style="color:var(--text-light);font-size:0.9rem;margin-bottom:8px">${t.category.toUpperCase()}</p>
            <p>${highlightText(t.definition, searchQuery)}</p>
          </div>
        `).join('') || '<p style="color:var(--text-light)">No terms found.</p>'}
      </div>
    `;

    root.querySelector('#glossary-search')?.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      render(root);
    });

    root.querySelectorAll('.filter-chip[data-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        categoryFilter = btn.dataset.cat;
        render(root);
      });
    });
  }

  // Export highlight function so other modules can use it
  return { render, highlightText };
df174df857e2f7c611ffee223659f82a230b668b
})();