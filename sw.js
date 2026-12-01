const CACHE_NAME = 'aerofatigue-v6-20261201';
const STATIC_ASSETS = [
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/helicopter_bg.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = e.request.url || '';
  if (url.includes('firestore') || url.includes('googleapis') || url.includes('firebase')) {
    return;
  }

  // Network-First for HTML / navigation / manifest / sw.js so updates appear immediately
  const isDocument =
    e.request.mode === 'navigate' ||
    url.endsWith('/') ||
    url.includes('.html') ||
    url.endsWith('manifest.json') ||
    url.endsWith('sw.js');

  if (isDocument) {
    e.respondWith(
      fetch(e.request, { cache: 'no-store' })
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(e.request, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(e.request).then((r) => r || caches.match('./index.html')))
    );
    return;
  }

  e.respondWith(
    caches.match(e.request).then((res) => res || fetch(e.request)).catch(() => caches.match('./index.html'))
  );
});
