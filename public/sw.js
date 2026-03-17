const CACHE_NAME = 'coffee-quiz-v3';
const ASSETS = [
  '/',
  '/manifest.json',
  '/images/night-owl-red-eye.jpg',
  '/images/health-nut-americano.jpg',
  '/images/social-butterfly-cappuccino.jpg',
  '/images/sweet-enthusiast-caramel-latte.jpg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    fetch(event.request)
      .catch(() => caches.match(event.request))
  );
});
