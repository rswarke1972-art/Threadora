/**
 * Threadora — Achievement System
 */
const ThreadoraAchievements = (function () {
  let achievements = [];
  let ranks = [];
  let userAchievements = { unlocked: [], points: 0 };

  async function init() {
    const data = await ThreadoraFirebase.fetchJSON('data/achievements.json');
    achievements = data.achievements;
    ranks = data.ranks;
  }

  async function load(uid) {
    userAchievements = await ThreadoraFirebase.loadUserData(uid, 'achievements') || { unlocked: [], points: 0 };
  }

  async function save(uid) {
    await ThreadoraFirebase.saveUserData(uid, 'achievements', userAchievements);
  }

  function getPoints() {
    return userAchievements.points || 0;
  }

  function unlock(id, points = 25) {
    if (!userAchievements.unlocked.includes(id)) {
      userAchievements.unlocked.push(id);
      userAchievements.points = (userAchievements.points || 0) + points;
      save(ThreadoraAuth.getUid());
      const ach = achievements.find((a) => a.id === id);
      if (ach) ThreadoraApp.showToast(`${ach.emoji} Unlocked: ${ach.name}!`);
      return true;
    }
    return false;
  }

  function checkAll() {
    const progress = ThreadoraProgress.getData();
    const lessons = progress?.lessons || {};
    const lessonCount = Object.values(lessons).filter((v) => v === 'complete').length;

    if (lessonCount >= 1) unlock('first-stitch');
    if ((progress?.stitchesViewed || []).length >= 10) unlock('stitch-explorer');
    if ((progress?.patternsSaved || []).length >= 5) unlock('pattern-collector');

    const streak = ThreadoraDashboard?.getStreak?.() || 0;
    if (streak >= 30) unlock('30-day-crafter');

    const amigurumiLessons = Object.keys(lessons).filter((k) => k.startsWith('amigurumi:') && lessons[k] === 'complete').length;
    if (amigurumiLessons >= 3) unlock('amigurumi-artist');

    if (lessons['crochet:granny-square'] === 'complete') unlock('granny-master');

    const macrameCount = Object.keys(lessons).filter((k) => k.startsWith('macrame:') && lessons[k] === 'complete').length;
    if (macrameCount >= 4) unlock('macrame-wizard');

    const tailoringCount = Object.keys(lessons).filter((k) => k.startsWith('tailoring:') && lessons[k] === 'complete').length;
    if (tailoringCount >= 1) unlock('tailoring-beginner');
  }

  function getRank() {
    const pts = getPoints();
    let rank = ranks[0];
    ranks.forEach((r) => { if (pts >= r.minPoints) rank = r; });
    return rank;
  }

  function render(root) {
    if (!root) return;
    checkAll();
    const rank = getRank();

    const cards = achievements.map((a) => {
      const unlocked = userAchievements.unlocked.includes(a.id);
      return `
        <div class="achievement-card ${unlocked ? 'unlocked' : 'locked'}">
          <div class="achievement-emoji">${a.emoji}</div>
          <div class="achievement-name">${a.name}</div>
          <p style="font-size:0.75rem;color:var(--text-light);margin-top:4px">${a.description}</p>
        </div>`;
    }).join('');

    root.innerHTML = `
      <div class="card" style="text-align:center">
        <span class="rank-badge" style="font-size:1.1rem">${rank.emoji} ${rank.name}</span>
        <p style="margin-top:8px"><strong>${getPoints()}</strong> craft points</p>
      </div>
      <h3 class="section-title">Badges</h3>
      <div class="achievement-grid">${cards}</div>
      <h3 class="section-title">Rank Ladder</h3>
      <ul class="lesson-list">
        ${ranks.map((r) => {
          const reached = getPoints() >= r.minPoints;
          return `<li class="lesson-item ${reached ? 'complete' : 'locked'}">
            <span class="lesson-status">${reached ? '✓' : '❌'}</span>
            <span>${r.emoji} ${r.name} — ${r.minPoints} pts</span>
          </li>`;
        }).join('')}
      </ul>`;
  }

  return { init, load, save, render, checkAll, getPoints, unlock, getRank };
})();
