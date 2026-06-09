
/**
 * Threadora — Fiber Arts Learning Paths
 */
const ThreadoraLearning = (function () {
  let categories = [];
  let activeCategory = 'crochet';

  async function init() {
    const data = await ThreadoraFirebase.fetchJSON('data/learning.json');
    categories = data.categories;
    window.__learningData = data;
  }

  function render(root) {
    if (!root) return;

    const tabs = categories.map((c) => `
      <button type="button" class="category-tab ${c.id === activeCategory ? 'active' : ''}" data-cat="${c.id}">
        ${c.emoji} ${c.name}
      </button>`).join('');

    const cat = categories.find((c) => c.id === activeCategory);
    if (!cat) return;

    const lessons = cat.lessons.map((lesson) => {
      const status = ThreadoraProgress.getLessonStatus(cat.id, lesson.id);
      const statusClass = status === 'complete' ? 'complete' : status === 'in-progress' ? 'in-progress' : 'locked';
      const icon = status === 'complete' ? '✓' : status === 'in-progress' ? '⚠' : '❌';
      return `
        <li class="lesson-item ${statusClass}" data-cat="${cat.id}" data-lesson="${lesson.id}">
          <span class="lesson-status">${icon}</span>
          <span>${lesson.name}</span>
          ${status !== 'locked' ? `<button type="button" class="btn btn-sm btn-ghost lesson-complete-btn" style="margin-left:auto">Mark Done</button>` : ''}
        </li>`;
    }).join('');

    root.innerHTML = `
      <div class="category-tabs">${tabs}</div>
      <h3 class="section-title">${cat.emoji} ${cat.name} Path</h3>
      <p style="margin-bottom:12px;color:var(--text-light);font-size:0.9rem">Beginner → Advanced progression</p>
      <ul class="lesson-list">${lessons}</ul>`;

    root.querySelectorAll('.category-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        activeCategory = tab.dataset.cat;
        render(root);
      });
    });

    root.querySelectorAll('.lesson-complete-btn').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const li = btn.closest('.lesson-item');
        const catId = li.dataset.cat;
        const lessonId = li.dataset.lesson;
        ThreadoraProgress.completeLesson(catId, lessonId);
        await ThreadoraProgress.save(ThreadoraAuth.getUid());
        ThreadoraApp.showToast('Lesson complete! +8% skill 🎉');
        render(root);
        ThreadoraAchievements?.render?.(document.getElementById('achievements-root'));
      });
    });

    root.querySelectorAll('.lesson-item:not(.locked)').forEach((li) => {
      li.addEventListener('click', (e) => {
        if (e.target.closest('.lesson-complete-btn')) return;
        const lessonId = li.dataset.lesson;
        const stitchMap = { 'magic-ring': 'magic-ring', 'single-crochet': 'single-crochet', 'double-crochet': 'double-crochet', 'granny-square': 'granny-square', 'satin-stitch': 'satin-stitch', 'french-knot': 'french-knot', 'square-knot': 'square-knot' };
        if (stitchMap[lessonId]) {
          ThreadoraStitchLibrary.openDetail(stitchMap[lessonId]);
        }
      });
    });
  }

  function setActiveCategory(id) {
    activeCategory = id;
  }

  return { init, render, setActiveCategory };
})();
df174df857e2f7c611ffee223659f82a230b668b
