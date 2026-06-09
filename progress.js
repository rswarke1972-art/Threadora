
/**
 * Threadora — Skill progress tracking
 */
const ThreadoraProgress = (function () {
  let data = null;

  async function load(uid) {
    data = await ThreadoraFirebase.loadUserData(uid, 'progress');
    if (!data) data = ThreadoraFirebase.getDefaultData('progress');
    return data;
  }

  async function save(uid) {
    await ThreadoraFirebase.saveUserData(uid, 'progress', data);
  }

  function getData() {
    return data;
  }

  function setSkill(category, percent) {
    if (!data.skills) data.skills = {};
    data.skills[category] = Math.min(100, Math.max(0, percent));
  }

  function completeLesson(categoryId, lessonId) {
    if (!data.lessons) data.lessons = {};
    const key = categoryId + ':' + lessonId;
    data.lessons[key] = 'complete';
    const cat = categoryId.replace(/-/g, ' ');
    if (data.skills[categoryId] !== undefined) {
      data.skills[categoryId] = Math.min(100, (data.skills[categoryId] || 0) + 8);
    }
    ThreadoraAchievements?.checkAll?.();
    return key;
  }

  function getLessonStatus(categoryId, lessonId) {
    const key = categoryId + ':' + lessonId;
    if (data.lessons?.[key] === 'complete') return 'complete';
    const lessons = data.lessons || {};
    const catLessons = Object.keys(lessons).filter((k) => k.startsWith(categoryId + ':'));
    const completed = catLessons.filter((k) => lessons[k] === 'complete').length;
    const learningData = window.__learningData;
    if (!learningData) return 'locked';
    const cat = learningData.categories.find((c) => c.id === categoryId);
    if (!cat) return 'locked';
    const idx = cat.lessons.findIndex((l) => l.id === lessonId);
    if (idx === 0) return completed > 0 && lessons[key] !== 'complete' ? 'in-progress' : lessons[key] === 'complete' ? 'complete' : 'in-progress';
    const prev = cat.lessons[idx - 1];
    if (lessons[categoryId + ':' + prev.id] === 'complete') {
      return lessons[key] === 'complete' ? 'complete' : 'in-progress';
    }
    return 'locked';
  }

  function markStitchViewed(stitchId) {
    if (!data) data = {};
    if (!data.stitchesViewed) data.stitchesViewed = [];
    if (!data.stitchesViewed.includes(stitchId)) {
      data.stitchesViewed.push(stitchId);
      ThreadoraAchievements?.checkAll?.();
    }
  }

  function savePattern(patternId) {
    if (!data) data = {};
    if (!data.patternsSaved) data.patternsSaved = [];
    if (!data.patternsSaved.includes(patternId)) {
      data.patternsSaved.push(patternId);
      ThreadoraAchievements?.checkAll?.();
    }
  }

  function render(root) {
    if (!root) return;
    const skills = data.skills || {};
    const labels = {
      crochet: 'Crochet', knitting: 'Knitting', amigurumi: 'Amigurumi',
      'loom-knitting': 'Loom Knitting', macrame: 'Macramé', embroidery: 'Embroidery',
      'cross-stitch': 'Cross Stitch', 'hand-sewing': 'Hand Sewing',
      'machine-sewing': 'Machine Sewing', tailoring: 'Tailoring', 'clothing-repair': 'Clothing Repair'
    };

    let html = '<div class="skill-bars">';
    Object.entries(skills).forEach(([key, pct]) => {
      html += `
        <div class="progress-card card">
          <div class="progress-header">
            <span>${labels[key] || key}</span>
            <span>${Math.round(pct)}%</span>
          </div>
          <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
        </div>`;
    });
    html += '</div>';

    const weak = data.weakAreas || [];
    if (weak.length) {
      html += `<div class="weak-areas card"><h4>⚠ Need Practice</h4>`;
      weak.forEach((w) => { html += `<span class="weak-tag">${w}</span>`; });
      html += '</div>';
    }

    root.innerHTML = html;
  }

  return {
    load, save, getData, setSkill, completeLesson, getLessonStatus,
    markStitchViewed, savePattern, render
  };
})();
df174df857e2f7c611ffee223659f82a230b668b
