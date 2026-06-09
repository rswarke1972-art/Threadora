
/**
 * Threadora — Project detail pages & Timer
 */
const ThreadoraProjects = (function () {
  let activeTimer = null;
  let timerInterval = null;
  let timeData = {};

  async function load(uid) {
    timeData = await ThreadoraFirebase.loadUserData(uid, 'project_times') || {};
  }

  async function save(uid) {
    await ThreadoraFirebase.saveUserData(uid, 'project_times', timeData);
  }

  function formatTime(seconds) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }

  async function openPattern(id) {
    const patterns = window.__patternsData || [];
    const p = patterns.find((x) => x.id === id);
    if (!p) return;

    if (!timeData[id]) timeData[id] = { total: 0, sessions: [] };
    
    // Auto-pause existing timer if switching projects
    if (activeTimer && activeTimer.id !== id && activeTimer.running) {
      toggleTimer(activeTimer.id);
    }

    ThreadoraProgress.savePattern(id);
    ThreadoraProgress.save(ThreadoraAuth.getUid());

    const root = document.getElementById('project-detail-root');
    if (!root) return;

    const materials = p.materials.map((m) => `<li>${m}</li>`).join('');
    const steps = p.steps.map((s, i) => `<li>${s}</li>`).join('');

    const currentTotal = timeData[id].total || 0;
    const isRunning = activeTimer && activeTimer.id === id && activeTimer.running;

    root.innerHTML = `
      <div class="back-bar">
        <button type="button" class="btn btn-ghost" id="project-back">← Back</button>
      </div>
      ${p.video ? `
      <div class="card" style="margin-bottom:16px">
        <h3 class="card-title">Tutorial Video</h3>
        <video controls style="width:100%;max-height:300px;border-radius:var(--radius-md)">
          <source src="${p.video}" type="video/mp4">
          Your browser does not support the video tag.
        </video>
      </div>
      ` : `
      <div class="item-card-visual" style="border-radius:var(--radius);margin-bottom:16px;font-size:5rem">${p.emoji}</div>
      `}
      <h1 style="font-family:var(--font-heading);font-size:2rem;color:var(--brown)">${p.name}</h1>
      <div class="item-meta" style="margin:12px 0">
        <span class="badge badge-${p.difficulty}">${p.difficulty}</span>
        <span>⏱ ${p.time}</span>
        <span>🧵 ${p.yarn}</span>
        <span>🪡 ${p.hook}</span>
      </div>
      
      <div class="card" style="text-align:center;background:linear-gradient(135deg,var(--sage),var(--beige))">
        <h3 class="card-title">Crafting Timer</h3>
        <div id="project-timer-display" style="font-family:var(--font-heading);font-size:3.5rem;font-weight:700;margin:12px 0;line-height:1;color:var(--brown)">
          ${formatTime(isRunning ? activeTimer.elapsed : currentTotal)}
        </div>
        <div style="display:flex;gap:8px">
          <button type="button" class="btn ${isRunning ? 'btn-ghost' : 'btn-primary'}" id="project-timer-toggle" style="flex:2">
            ${isRunning ? '⏸ Pause' : '▶ Start Session'}
          </button>
          <button type="button" class="btn btn-ghost" id="project-timer-reset" style="flex:1">Reset</button>
        </div>
        <p style="font-size:0.8rem;color:var(--text-light);margin-top:12px">Total time recorded: <span id="project-total-display">${formatTime(currentTotal)}</span></p>
      </div>

      <div class="card">
        <h3 class="card-title">Materials</h3>
        <ul>${materials}</ul>
      </div>
      <div class="card">
        <h3 class="card-title">Pattern Steps</h3>
        <ol class="step-list">${steps}</ol>
      </div>
      <div style="display:flex;gap:8px;margin-top:16px">
        <button type="button" class="btn btn-primary" id="project-download" style="flex:1">💾 Save JSON</button>
        <button type="button" class="btn btn-secondary" id="project-print" style="flex:1">🖨️ Print to PDF</button>
      </div>
      <button type="button" class="btn btn-primary btn-block" id="project-craft" style="margin-top:12px">📱 Craft Mode</button>`;

    const display = root.querySelector('#project-timer-display');
    const toggleBtn = root.querySelector('#project-timer-toggle');
    const totalDisplay = root.querySelector('#project-total-display');

    function updateTimerUI() {
      if (!activeTimer || activeTimer.id !== id) return;
      display.textContent = formatTime(activeTimer.elapsed);
    }

    if (isRunning) {
      clearInterval(timerInterval);
      timerInterval = setInterval(() => {
        activeTimer.elapsed++;
        updateTimerUI();
      }, 1000);
    }

    toggleBtn?.addEventListener('click', async () => {
      if (activeTimer && activeTimer.id === id && activeTimer.running) {
        // Pause
        clearInterval(timerInterval);
        activeTimer.running = false;
        timeData[id].total = activeTimer.elapsed;
        timeData[id].sessions.push({ date: new Date().toISOString(), duration: activeTimer.elapsed - activeTimer.startElapsed });
        await save(ThreadoraAuth.getUid());
        toggleBtn.textContent = '▶ Resume';
        toggleBtn.className = 'btn btn-primary';
        totalDisplay.textContent = formatTime(timeData[id].total);
      } else {
        // Start
        if (!activeTimer || activeTimer.id !== id) {
          activeTimer = { id, elapsed: timeData[id].total, startElapsed: timeData[id].total, running: true };
        } else {
          activeTimer.running = true;
          activeTimer.startElapsed = activeTimer.elapsed;
        }
        timerInterval = setInterval(() => {
          activeTimer.elapsed++;
          updateTimerUI();
        }, 1000);
        toggleBtn.textContent = '⏸ Pause';
        toggleBtn.className = 'btn btn-ghost';
      }
    });

    root.querySelector('#project-timer-reset')?.addEventListener('click', async () => {
      if (confirm('Reset timer for this project?')) {
        clearInterval(timerInterval);
        activeTimer = null;
        timeData[id].total = 0;
        await save(ThreadoraAuth.getUid());
        display.textContent = formatTime(0);
        totalDisplay.textContent = formatTime(0);
        toggleBtn.textContent = '▶ Start Session';
        toggleBtn.className = 'btn btn-primary';
      }
    });

    document.getElementById('project-back')?.addEventListener('click', () => ThreadoraApp.navigate('patterns'));
    
    document.getElementById('project-print')?.addEventListener('click', () => {
      // Create a printable overlay
      const printRoot = document.createElement('div');
      printRoot.className = 'print-only';
      printRoot.innerHTML = `
        <div style="padding:40px;font-family:serif;color:#000">
          <h1 style="font-size:3rem;text-align:center">${p.name}</h1>
          <p style="text-align:center;font-style:italic">Generated by Threadora</p>
          <hr style="margin:20px 0">
          <p><strong>Difficulty:</strong> ${p.difficulty} | <strong>Time:</strong> ${p.time} | <strong>Yarn:</strong> ${p.yarn}</p>
          <p><strong>Your Time Logged:</strong> ${formatTime(timeData[id]?.total || 0)}</p>
          <hr style="margin:20px 0">
          <h2>Materials</h2>
          <ul>${materials}</ul>
          <h2 style="margin-top:20px">Steps</h2>
          <ol>${steps}</ol>
        </div>
      `;
      document.body.appendChild(printRoot);
      window.print();
      document.body.removeChild(printRoot);
    });

    document.getElementById('project-download')?.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(p, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${p.id}-pattern.json`;
      a.click();
      ThreadoraApp.showToast('Pattern downloaded! 🧶');
    });
    document.getElementById('project-craft')?.addEventListener('click', () => {
      ThreadoraCraftMode.startTutorial(p.name, p.steps, p.id);
      ThreadoraApp.navigate('craftmode');
    });

    ThreadoraApp.navigate('project');
  }

  function toggleTimer(id) {
    if (activeTimer && activeTimer.id === id && activeTimer.running) {
      clearInterval(timerInterval);
      activeTimer.running = false;
      timeData[id].total = activeTimer.elapsed;
      timeData[id].sessions.push({ date: new Date().toISOString(), duration: activeTimer.elapsed - activeTimer.startElapsed });
      save(ThreadoraAuth.getUid());
    }
  }

  return { load, save, openPattern };
})();
df174df857e2f7c611ffee223659f82a230b668b
