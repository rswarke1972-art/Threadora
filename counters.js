
/**
 * Threadora — Multi-Project Stitch Counters
 */
const ThreadoraCounters = (function () {
  let counters = [];

  async function load(uid) {
    counters = await ThreadoraFirebase.loadUserData(uid, 'counters') || [];
  }

  async function save(uid) {
    await ThreadoraFirebase.saveUserData(uid, 'counters', counters);
  }

  function render(root) {
    if (!root) return;

    root.innerHTML = `
      <div class="card" style="margin-bottom:16px">
        <h3 class="card-title">Create New Counter</h3>
        <form id="counter-form" class="tool-form">
          <div class="grid-2">
            <div><label>Counter Name</label><input type="text" id="counter-name" required placeholder="e.g. Left Sleeve" style="width:100%;padding:10px;border-radius:var(--radius-sm);border:1px solid var(--dusty-rose)"></div>
            <div><label>Project (Optional)</label><input type="text" id="counter-project" placeholder="e.g. Winter Sweater" style="width:100%;padding:10px;border-radius:var(--radius-sm);border:1px solid var(--dusty-rose)"></div>
            <div style="grid-column: 1 / -1"><label>Goal Count (Optional)</label><input type="number" id="counter-goal" min="1" placeholder="e.g. 120" style="width:100%;padding:10px;border-radius:var(--radius-sm);border:1px solid var(--dusty-rose)"></div>
          </div>
          <button type="submit" class="btn btn-primary" style="margin-top:16px">Add Counter</button>
        </form>
      </div>
      <div class="grid-2">
        ${counters.map(c => {
          const progress = c.goal ? Math.min(100, Math.round((c.count / c.goal) * 100)) : 0;
          return `
            <div class="card item-card" style="padding:16px;text-align:center">
              <h3 style="margin-bottom:4px;font-family:var(--font-heading);font-size:1.5rem;color:var(--brown)">${c.name}</h3>
              ${c.project ? `<p style="font-size:0.85rem;color:var(--text-light)">${c.project}</p>` : ''}
              
              <div class="stitch-counter-display" style="padding:12px 0">
                <span style="font-size:3rem;font-weight:700;font-family:var(--font-heading);line-height:1">${c.count}</span>
                ${c.goal ? `<span style="font-size:0.9rem;color:var(--text-light)">/ ${c.goal}</span>` : ''}
              </div>

              ${c.goal ? `<div class="progress-bar" style="margin-bottom:12px"><div class="progress-fill" style="width:${progress}%"></div></div>` : ''}
              
              <div style="display:flex;gap:8px;margin-bottom:12px">
                <button type="button" class="btn btn-ghost counter-dec" data-id="${c.id}" style="flex:1;min-height:40px;font-size:1.2rem">-</button>
                <button type="button" class="btn btn-primary counter-inc" data-id="${c.id}" style="flex:2;min-height:40px;font-size:1.2rem">+</button>
              </div>
              <div style="display:flex;gap:8px">
                <button type="button" class="btn btn-ghost btn-sm counter-reset" data-id="${c.id}" style="flex:1">Reset</button>
                <button type="button" class="btn btn-ghost btn-sm counter-delete" data-id="${c.id}" style="flex:1;color:#c0392b;border-color:#e9b7b7">Delete</button>
              </div>
            </div>
          `;
        }).join('') || '<p style="color:var(--text-light);grid-column:1/-1">No active counters.</p>'}
      </div>
    `;

    root.querySelector('#counter-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = root.querySelector('#counter-name').value;
      const project = root.querySelector('#counter-project').value;
      const goal = parseInt(root.querySelector('#counter-goal').value, 10) || null;
      
      counters.push({ id: Date.now().toString(), name, project, goal, count: 0 });
      await save(ThreadoraAuth.getUid());
      render(root);
    });

    root.querySelectorAll('.counter-inc').forEach(btn => {
      btn.addEventListener('click', async () => {
        const c = counters.find(x => x.id === btn.dataset.id);
        if (c) {
          c.count++;
          if (navigator.vibrate) navigator.vibrate(50);
          await save(ThreadoraAuth.getUid());
          render(root);
        }
      });
    });

    root.querySelectorAll('.counter-dec').forEach(btn => {
      btn.addEventListener('click', async () => {
        const c = counters.find(x => x.id === btn.dataset.id);
        if (c && c.count > 0) {
          c.count--;
          await save(ThreadoraAuth.getUid());
          render(root);
        }
      });
    });

    root.querySelectorAll('.counter-reset').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (confirm('Reset counter to zero?')) {
          const c = counters.find(x => x.id === btn.dataset.id);
          if (c) {
            c.count = 0;
            await save(ThreadoraAuth.getUid());
            render(root);
          }
        }
      });
    });

    root.querySelectorAll('.counter-delete').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (confirm('Delete this counter permanently?')) {
          counters = counters.filter(x => x.id !== btn.dataset.id);
          await save(ThreadoraAuth.getUid());
          render(root);
        }
      });
    });
  }

  return { load, save, render };
df174df857e2f7c611ffee223659f82a230b668b
})();