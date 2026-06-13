const CACHE_NAME = 'threadora-cache-v1';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './auth.js',
  './firebase.js',
  './mobile.js',
  './progress.js',
  './dashboard.js',
  './learning.js',
  './stitchlibrary.js',
  './patterns.js',
  './projects.js',
  './amigurumi.js',
  './macrame.js',
  './embroidery.js',
  './tailoring.js',
  './crossstitch.js',
  './planner.js',
  './achievements.js',
  './gallery.js',
  './craftmode.js',
  './data/learning.json',
  './data/patterns.json',
  './data/stitches.json',
  './data/achievements.json',
  'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=Nunito:wght@400;500;600;700&display=swap'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(ASSETS_TO_CACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) return caches.delete(cache);
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse;

      return fetch(event.request).then((networkResponse) => {
        // Cache dynamic assets if needed
        return networkResponse;
      }).catch(() => {
        // Offline fallback
        if (event.request.headers.get('accept').includes('text/html')) {
          return caches.match('./index.html');
        }
      });
    })
  );
});
