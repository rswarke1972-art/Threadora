/**
 * Threadora — Smart Dashboard
 */
const ThreadoraDashboard = (function () {
  let checklist = [];
  let projects = [];
  let streak = { count: 0 };
  let quoteIndex = 0;

  async function load(uid) {
    checklist = await ThreadoraFirebase.loadUserData(uid, 'checklist') || [];
    projects = await ThreadoraFirebase.loadUserData(uid, 'projects') || [];
    streak = await ThreadoraFirebase.loadUserData(uid, 'streak') || { count: 0, lastDate: '' };
    updateStreak();
    try {
      const learning = await ThreadoraFirebase.fetchJSON('data/learning.json');
      window.__learningQuotes = learning.quotes;
    } catch { /* use default */ }
  }

  async function save(uid) {
    await ThreadoraFirebase.saveUserData(uid, 'checklist', checklist);
    await ThreadoraFirebase.saveUserData(uid, 'projects', projects);
    await ThreadoraFirebase.saveUserData(uid, 'streak', streak);
  }

  function updateStreak() {
    const today = new Date().toISOString().slice(0, 10);
    if (streak.lastDate === today) return;
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    if (streak.lastDate === yesterday) {
      streak.count = (streak.count || 0) + 1;
    } else if (streak.lastDate !== today) {
      streak.count = streak.lastDate ? 1 : 1;
    }
    streak.lastDate = today;
    const headerStreak = document.getElementById('header-streak');
    if (headerStreak) headerStreak.textContent = streak.count || 0;
  }

  function getRank() {
    const points = ThreadoraAchievements?.getPoints?.() || 0;
    const ranks = [
      { min: 500, name: 'Fiber Artist', emoji: '👑' },
      { min: 300, name: 'Master Stitcher', emoji: '🪡' },
      { min: 150, name: 'Pattern Explorer', emoji: '✨' },
      { min: 50, name: 'Thread Apprentice', emoji: '🧶' },
      { min: 0, name: 'Beginner Crafter', emoji: '🌱' }
    ];
    return ranks.find((r) => points >= r.min) || ranks[ranks.length - 1];
  }

  function getQuote() {
    const quotes = window.__learningQuotes || [
      'One stitch at a time 🧶',
      'Every master was once a beginner.',
      'Crafting is love made visible.'
    ];
    quoteIndex = (quoteIndex + 1) % quotes.length;
    return quotes[quoteIndex];
  }

  function getChallenges() {
    const progress = window.ThreadoraProgress ? ThreadoraProgress.getData() : null;
    const skills = progress?.skills || {};
    const lessons = progress?.lessons || {};
    
    const challenges = [];
    const dayOfWeek = new Date().getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    if (isWeekend) {
      challenges.push({ type: 'Weekend Challenge', title: 'Start a new project', reward: '+50 pts', icon: '🌟' });
    } else {
      challenges.push({ type: 'Daily Challenge', title: 'Stitch for 15 minutes', reward: '+10 pts', icon: '⏱' });
    }

    if ((skills.amigurumi || 0) < 30) {
      challenges.push({ type: 'Skill Challenge', title: 'Practice the Magic Ring', reward: '+20 pts', icon: '🐻', action: () => { ThreadoraApp.navigate('stitches'); } });
    } else if (!lessons['knitting:purl-stitch']) {
      challenges.push({ type: 'Skill Challenge', title: 'Learn the Purl Stitch', reward: '+20 pts', icon: '🧶', action: () => { ThreadoraApp.navigate('learn'); } });
    } else {
      challenges.push({ type: 'Skill Challenge', title: 'Try a Macramé Knot', reward: '+20 pts', icon: '🪢', action: () => { ThreadoraApp.navigate('macrame'); } });
    }

    return challenges;
  }

  function render() {
    const root = document.getElementById('dashboard-root');
    if (!root) return;

    const rank = getRank();
    const quote = getQuote();
    const challenges = getChallenges();

    let checklistHtml = checklist.map((item) => `
      <li class="${item.done ? 'done' : ''}" data-id="${item.id}">
        <input type="checkbox" id="chk-${item.id}" ${item.done ? 'checked' : ''}>
        <label for="chk-${item.id}">${item.text}</label>
      </li>`).join('');

    let projectsHtml = projects.map((p) => `
      <div class="progress-card card" data-project="${p.id}">
        <div class="progress-header">
          <span>${p.emoji} ${p.name}</span>
          <span>${p.progress}%</span>
        </div>
        <div class="progress-bar"><div class="progress-fill" style="width:${p.progress}%"></div></div>
      </div>`).join('');

    let challengesHtml = challenges.map((c, i) => `
      <div class="card challenge-card" style="display:flex;align-items:center;gap:12px;padding:12px;margin-bottom:8px;background:var(--cream);border:1px solid var(--dusty-rose)">
        <div style="font-size:2rem">${c.icon}</div>
        <div style="flex:1">
          <p style="font-size:0.75rem;color:var(--text-light);text-transform:uppercase;font-weight:700;margin-bottom:2px">${c.type}</p>
          <p style="font-weight:600;color:var(--text);margin-bottom:4px">${c.title}</p>
          <span class="badge" style="background:var(--gold);color:#fff">${c.reward}</span>
        </div>
        ${c.action ? `<button type="button" class="btn btn-primary btn-sm challenge-action" data-idx="${i}">Go</button>` : ''}
      </div>
    `).join('');

    root.innerHTML = `
      <div class="dashboard-hero">
        <h2>Good day, Crafter ✨</h2>
      </div>
      <blockquote class="quote-card">"${quote}"</blockquote>
      <div class="dashboard-grid">
        <div class="card streak-card">
          <div>
            <div class="streak-num">${streak.count || 0}</div>
            <div>Day Stitch Streak 🔥</div>
          </div>
          <span style="font-size:2.5rem">🧶</span>
        </div>
        <div class="card">
          <span class="rank-badge">${rank.emoji} ${rank.name}</span>
          <h3 class="card-title">Today's Craft Plan</h3>
          <ul class="checklist">${checklistHtml}</ul>
        </div>
        <div class="card" style="grid-column: 1 / -1">
          <h3 class="card-title">Personalized Challenges</h3>
          <div class="grid-2">${challengesHtml}</div>
        </div>
        <div class="card" style="grid-column: 1 / -1">
          <h3 class="card-title">Ongoing Projects</h3>
          ${projectsHtml || '<p style="color:var(--text-light)">No projects yet — browse Patterns!</p>'}
        </div>
      </div>
      <div class="section-title">Quick Actions</div>
      <div class="grid-2">
        <button type="button" class="btn btn-secondary btn-block" data-quick="craftmode">📱 Craft Mode</button>
        <button type="button" class="btn btn-ghost btn-block" data-quick="planner">🧺 Plan a Project</button>
      </div>`;

    root.querySelectorAll('.checklist input').forEach((cb) => {
      cb.addEventListener('change', async () => {
        const li = cb.closest('li');
        const id = li?.dataset.id;
        const item = checklist.find((c) => c.id === id);
        if (item) {
          item.done = cb.checked;
          li?.classList.toggle('done', cb.checked);
          await save(ThreadoraAuth.getUid());
        }
      });
    });

    root.querySelectorAll('.challenge-action').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.idx, 10);
        if (challenges[idx] && challenges[idx].action) {
          challenges[idx].action();
        }
      });
    });

    root.querySelectorAll('[data-quick]').forEach((btn) => {
      btn.addEventListener('click', () => ThreadoraApp.navigate(btn.dataset.quick));
    });

    const headerStreak = document.getElementById('header-streak');
    if (headerStreak) headerStreak.textContent = streak.count || 0;
  }

  function getStreak() {
    return streak.count || 0;
  }

  return { load, save, render, getStreak, getRank };
})();
