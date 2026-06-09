
/**
 * Threadora — Community Gallery (Pinterest-style)
 */
const ThreadoraGallery = (function () {
  let posts = [];
  let saved = new Set();

  const seedPosts = [
    { id: 'seed-1', text: 'My first teddy bear 🐻', emoji: '🐻', author: 'StitchLover', likes: 42 },
    { id: 'seed-2', text: 'Granny square blanket progress', emoji: '🟪', author: 'CozyCrafter', likes: 28 },
    { id: 'seed-3', text: 'Macramé plant hanger for my kitchen 🪴', emoji: '🪴', author: 'KnotQueen', likes: 56 },
    { id: 'seed-4', text: 'French knot flower embroidery 🌸', emoji: '🌸', author: 'ThreadArt', likes: 91 },
    { id: 'seed-5', text: 'Winter scarf season! 🧣', emoji: '🧣', author: 'WarmHands', likes: 33 },
    { id: 'seed-6', text: 'Baby bunny amigurumi gift 👶', emoji: '🐰', author: 'PlushieMom', likes: 67 }
  ];

  async function load(uid) {
    const stored = await ThreadoraFirebase.loadUserData(uid, 'gallery');
    posts = stored?.posts?.length ? stored.posts : [...seedPosts];
    saved = new Set(stored?.saved || []);
  }

  async function save(uid) {
    await ThreadoraFirebase.saveUserData(uid, 'gallery', { posts, saved: [...saved] });
  }

  function render(root) {
    if (!root) return;

    root.innerHTML = `
      <div class="card gallery-upload">
        <h3 class="card-title">Share Your Craft</h3>
        <textarea id="gallery-caption" placeholder="My first teddy bear 🐻"></textarea>
        <select id="gallery-emoji" style="width:100%;padding:12px;border-radius:var(--radius-sm);border:1px solid var(--dusty-rose);margin-bottom:8px">
          <option value="🐻">🐻 Plushie</option>
          <option value="🧣">🧣 Scarf</option>
          <option value="🌸">🌸 Embroidery</option>
          <option value="🪴">🪴 Macramé</option>
          <option value="🧶">🧶 Crochet</option>
          <option value="👗">👗 Sewing</option>
        </select>
        <button type="button" class="btn btn-primary btn-block" id="gallery-post">Post to Gallery</button>
      </div>
      <div class="gallery-masonry" id="gallery-feed"></div>`;

    function renderFeed() {
      const feed = root.querySelector('#gallery-feed');
      feed.innerHTML = posts.map((p) => `
        <article class="gallery-pin" data-id="${p.id}">
          <div class="gallery-pin-visual">${p.emoji}</div>
          <div class="gallery-pin-body">
            <p>${escapeHtml(p.text)}</p>
            <small style="color:var(--text-light)">by ${escapeHtml(p.author)}</small>
            <div class="gallery-actions">
              <button type="button" class="like-btn" data-id="${p.id}">❤️ ${p.likes}</button>
              <button type="button" class="save-btn ${saved.has(p.id) ? 'saved' : ''}" data-id="${p.id}">${saved.has(p.id) ? '✓ Saved' : '🔖 Save'}</button>
            </div>
          </div>
        </article>`).join('');

      feed.querySelectorAll('.like-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const post = posts.find((x) => x.id === btn.dataset.id);
          if (post) {
            post.likes++;
            save(ThreadoraAuth.getUid());
            renderFeed();
          }
        });
      });

      feed.querySelectorAll('.save-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.id;
          if (saved.has(id)) saved.delete(id);
          else saved.add(id);
          save(ThreadoraAuth.getUid());
          renderFeed();
          ThreadoraApp.showToast(saved.has(id) ? 'Saved to inspiration board!' : 'Removed from board');
        });
      });
    }

    root.querySelector('#gallery-post')?.addEventListener('click', async () => {
      const text = root.querySelector('#gallery-caption').value.trim();
      const emoji = root.querySelector('#gallery-emoji').value;
      if (!text) {
        ThreadoraApp.showToast('Add a caption first!');
        return;
      }
      const user = ThreadoraAuth.getUser();
      posts.unshift({
        id: 'post-' + Date.now(),
        text,
        emoji,
        author: user?.displayName || 'Guest Crafter',
        likes: 0
      });
      await save(ThreadoraAuth.getUid());
      root.querySelector('#gallery-caption').value = '';
      ThreadoraAchievements.unlock('gallery-star');
      ThreadoraApp.showToast('Posted to gallery! 🌍');
      renderFeed();
    });

    renderFeed();
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  return { load, save, render };
})();
df174df857e2f7c611ffee223659f82a230b668b
