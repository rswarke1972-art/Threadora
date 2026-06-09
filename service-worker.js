
// ============================================
// MINDHAVEN - Service Worker for PWA
// ============================================

const CACHE_NAME = 'mindhaven-v2.0.0';
const urlsToCache = [
    './',
    './index.html',
    './styles.css',
    './manifest.json',
    './icons/icon-192.png',
    './icons/icon-512.png',
    './app.js',
    './dashboard.js',
    './checkin.js',
    './mentalhealth.js',
    './coping.js',
    './calmspace.js',
    './journal.js',
    './gratitude.js',
    './moodcalendar.js',
    './dailycheckin.js',
    './streaks.js',
    './breathing.js',
    './cbt.js',
    './triggers.js',
    './sleep.js',
    './reflection.js',
    './recommendations.js',
    './resources.js',
    './insights.js',
    './crisis.js',
    './achievements.js',
    './search.js',
    './settings.js',
    './mobile.js',
    './lowenergy.js',
    './emergency.js',
    './assessment.js',
    './goals.js',
    './reminders.js',
    './guidedjournal.js',
    './patterns.js',
    './support.js',
    './pwa-install.js',
    './shortcuts.js',
    './swipe.js'
];

// Install Service Worker
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('Opened cache');
                return cache.addAll(urlsToCache);
            })
    );
});

// Activate Service Worker
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        console.log('Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
    
    // Take control of all pages immediately
    return self.clients.claim();
});

// Fetch Service Worker
self.addEventListener('fetch', (event) => {
    event.respondWith(
        caches.match(event.request)
            .then((response) => {
                // Cache hit - return response
                if (response) {
                    return response;
                }

                // Clone the request
                const fetchRequest = event.request.clone();

                return fetch(fetchRequest).then((response) => {
                    // Check if valid response
                    if (!response || response.status !== 200 || response.type !== 'basic') {
                        return response;
                    }

                    // Clone the response
                    const responseToCache = response.clone();

                    caches.open(CACHE_NAME)
                        .then((cache) => {
                            cache.put(event.request, responseToCache);
                        });

                    return response;
                }).catch(() => {
                    // If fetch fails, try to return from cache
                    return caches.match(event.request);
                });
            })
    );
});
df174df857e2f7c611ffee223659f82a230b668b
