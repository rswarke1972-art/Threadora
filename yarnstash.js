
/**
 * Threadora — Yarn Stash Manager
 */
const ThreadoraStash = (function () {
  let stash = [];
  let searchQuery = '';
  let filterWeight = 'all';

  async function load(uid) {
    stash = await ThreadoraFirebase.loadUserData(uid, 'stash') || [];
  }

  async function save(uid) {
    await ThreadoraFirebase.saveUserData(uid, 'stash', stash);
  }

  function render(root) {
    if (!root) return;

    const filtered = stash.filter(y => {
      const matchSearch = !searchQuery || y.brand.toLowerCase().includes(searchQuery.toLowerCase()) || y.color.toLowerCase().includes(searchQuery.toLowerCase());
      const matchWeight = filterWeight === 'all' || y.weight === filterWeight;
      return matchSearch && matchWeight;
    });

    const weights = ['Lace', 'Fingering', 'Sport', 'DK', 'Worsted', 'Bulky', 'Super Bulky'];
    const weightOptions = weights.map(w => `<option value="${w}">${w}</option>`).join('');

    root.innerHTML = `
      <div class="card" style="margin-bottom:16px">
        <h3 class="card-title">Add New Yarn</h3>
        <form id="stash-form" class="tool-form">
          <div class="grid-2">
            <div><label>Brand/Name</label><input type="text" id="stash-brand" required placeholder="e.g. Lion Brand Basic" style="width:100%;padding:10px;border-radius:var(--radius-sm);border:1px solid var(--dusty-rose)"></div>
            <div><label>Color</label><input type="text" id="stash-color" required placeholder="e.g. Mustard Yellow" style="width:100%;padding:10px;border-radius:var(--radius-sm);border:1px solid var(--dusty-rose)"></div>
            <div><label>Weight</label><select id="stash-weight">${weightOptions}</select></div>
            <div><label>Quantity (Skeins)</label><input type="number" id="stash-quantity" required min="1" value="1" style="width:100%;padding:10px;border-radius:var(--radius-sm);border:1px solid var(--dusty-rose)"></div>
            <div style="grid-column: 1 / -1"><label>Yardage (per skein)</label><input type="number" id="stash-yardage" placeholder="e.g. 200" style="width:100%;padding:10px;border-radius:var(--radius-sm);border:1px solid var(--dusty-rose)"></div>
          </div>
          <button type="submit" class="btn btn-primary" style="margin-top:16px">Add to Stash</button>
        </form>
      </div>
      <div class="search-bar">
        <input type="search" id="stash-search" placeholder="Search stash..." value="${searchQuery}">
      </div>
      <div class="filter-row">
        <button type="button" class="filter-chip ${filterWeight === 'all' ? 'active' : ''}" data-weight="all">All</button>
        ${weights.map(w => `<button type="button" class="filter-chip ${filterWeight === w ? 'active' : ''}" data-weight="${w}">${w}</button>`).join('')}
      </div>
      <div class="grid-auto">
        ${filtered.map(y => `
          <div class="card item-card" style="padding:16px">
            <h3 style="margin-bottom:4px">${y.brand}</h3>
            <p style="font-weight:600;color:var(--dusty-rose)">${y.color}</p>
            <div class="item-meta" style="margin-top:8px">
              <span class="badge">${y.weight}</span>
              <span>${y.quantity} skeins</span>
              ${y.yardage ? `<span>${y.yardage} yds/skein</span>` : ''}
            </div>
            <button type="button" class="btn btn-ghost btn-sm stash-delete" data-id="${y.id}" style="margin-top:12px;width:100%">Remove</button>
          </div>
        `).join('') || '<p style="color:var(--text-light)">No yarn found in your stash.</p>'}
      </div>
    `;

    root.querySelector('#stash-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const brand = root.querySelector('#stash-brand').value;
      const color = root.querySelector('#stash-color').value;
      const weight = root.querySelector('#stash-weight').value;
      const quantity = parseInt(root.querySelector('#stash-quantity').value, 10);
      const yardage = parseInt(root.querySelector('#stash-yardage').value, 10) || 0;
      
      stash.push({ id: Date.now().toString(), brand, color, weight, quantity, yardage });
      await save(ThreadoraAuth.getUid());
      ThreadoraApp.showToast('Yarn added to stash! 🧶');
      render(root);
    });

    root.querySelector('#stash-search')?.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      render(root);
    });

    root.querySelectorAll('.filter-chip[data-weight]').forEach(btn => {
      btn.addEventListener('click', () => {
        filterWeight = btn.dataset.weight;
        render(root);
      });
    });

    root.querySelectorAll('.stash-delete').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (confirm('Remove this yarn from your stash?')) {
          stash = stash.filter(y => y.id !== btn.dataset.id);
          await save(ThreadoraAuth.getUid());
          render(root);
        }
      });
    });
  }

  return { load, save, render };
df174df857e2f7c611ffee223659f82a230b668b
})();