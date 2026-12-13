// Offline cache for the app shell. Bump VERSION whenever app files change.
const VERSION = 'v15';
const CACHE = `wendler-log-${VERSION}`;
const ASSETS = [
  './', './index.html', './css/app.css', './js/app.js', './js/core.js', './js/store.js', './js/library.js', './js/programs.js',
  './manifest.webmanifest', './icons/icon.svg', './icons/apple-touch-icon.png', './icons/icon-192.png', './icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

// Network first (so updates show up when online), falling back to cache offline.
// cache: 'no-cache' revalidates with the server instead of reusing the browser's HTTP cache
// (GitHub Pages lets browsers keep files for 10 minutes, which hid updates).
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('./index.html'))),
  );
});
