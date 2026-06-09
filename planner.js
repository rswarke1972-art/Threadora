
/**
 * Threadora — Project Planner with smart recommendations
 */
const ThreadoraPlanner = (function () {
  function render(root) {
    if (!root) return;

    root.innerHTML = `
      <div class="card planner-form">
        <h3 class="card-title">Tell us about your craft session</h3>
        <label for="planner-skill">Skill level</label>
        <select id="planner-skill">
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
        <label for="planner-time">Time available</label>
        <select id="planner-time">
          <option value="30 min">30 minutes</option>
          <option value="1 hour" selected>1–2 hours</option>
          <option value="weekend project">Weekend</option>
        </select>
        <label for="planner-purpose">Purpose</label>
        <select id="planner-purpose">
          <option value="relax">Relax & practice</option>
          <option value="gift">Gift for someone</option>
          <option value="decor">Home decor</option>
          <option value="wear">Something to wear</option>
        </select>
        <button type="button" class="btn btn-primary btn-block" id="planner-go" style="margin-top:16px">Get Recommendations ✨</button>
      </div>
      <div id="planner-results" class="planner-results hidden"></div>`;

    root.querySelector('#planner-go')?.addEventListener('click', () => {
      const skill = root.querySelector('#planner-skill').value;
      const time = root.querySelector('#planner-time').value;
      const purpose = root.querySelector('#planner-purpose').value;

      let recs = ThreadoraPatterns.getRecommendations(skill, time, purpose);
      if (!recs.length) {
        recs = (window.__patternsData || []).filter((p) => p.difficulty === 'beginner').slice(0, 4);
      }

      const defaults = [
        { id: 'bunny-plushie', name: 'Mini Teddy Bear', emoji: '🐻' },
        { id: 'tote-bag', name: 'Simple Tote Bag', emoji: '👜' },
        { id: 'winter-scarf', name: 'Easy Scarf', emoji: '🧣' },
        { id: 'flower-bouquet-small', name: 'Flower Bouquet', emoji: '💐' }
      ];

      const items = recs.length ? recs : defaults.map((d) => ({ ...d, difficulty: 'beginner' }));

      const results = root.querySelector('#planner-results');
      results.classList.remove('hidden');
      results.innerHTML = `
        <h3 class="section-title">Recommended for You</h3>
        ${items.map((p) => `
          <div class="recommendation-item" data-pattern="${p.id}">
            <span>${p.emoji}</span>
            <div>
              <strong>${p.name}</strong>
              <div class="item-meta">${p.difficulty || 'beginner'} · ${p.time || time}</div>
            </div>
          </div>`).join('')}`;

      results.querySelectorAll('.recommendation-item').forEach((el) => {
        el.addEventListener('click', () => ThreadoraProjects.openPattern(el.dataset.pattern));
      });
    });
  }

  return { render };
})();
df174df857e2f7c611ffee223659f82a230b668b
