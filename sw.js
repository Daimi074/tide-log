// 驗潮記錄 service worker：第一次打開後離線也能用。
// 改版時把 VERSION 改掉，手機會下載新版並在畫面下方提示「重新整理」。
const VERSION = '1.3.0';
const CACHE = 'tide-' + VERSION;
const FILES = [
  './', './index.html', './manifest.json', './install.html', './qr.png',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(u => new Request(u, { cache: 'reload' })))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('tide-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    if (req.mode === 'navigate') {
      try { return await fetch(req); } catch { return (await cache.match('./index.html')) || Response.error(); }
    }
    return fetch(req);
  })());
});
