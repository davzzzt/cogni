// Netz zuerst, damit Updates sofort ankommen; ohne Netz aus dem Zwischenspeicher.
const CACHE = 'cogni';
self.addEventListener('install', () => self.skipWaiting());
// Die Seite schickt nach dem Start die Liste ihrer Dateien samt aller Logos.
self.addEventListener('message', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(e.data))));
self.addEventListener('activate', e => e.waitUntil(clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || Response.error()));
});
