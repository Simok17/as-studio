/* A/S Studio: keeps the page and photos available when the connection is poor.
   Network first, so a new version of the site always wins; the cache is only a fallback.
   Requests to other sites (the Google booking script, fonts) are never touched. */
const CACHE = 'asstudio-v1';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'img/gran-apertura.jpg', 'img/estudio.jpg'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(r).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r.mode === 'navigate' ? 'index.html' : r, copy)); }
      return res;
    }).catch(() => caches.match(r.mode === 'navigate' ? 'index.html' : r))
  );
});
