const CACHE = 'guide-v1';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './index.html'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  const mine = u.origin === location.origin, font = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (r.method !== 'GET' || !(mine || font)) return;
  // network first, so updates show; saved copy when offline or slow
  const net = fetch(r).then(res => {
    if (res.status === 200 || res.type === 'opaque') {
      const copy = res.clone();
      e.waitUntil(caches.open(CACHE).then(c => c.put(r, copy)));
    }
    return res;
  });
  const saved = () => caches.match(r, { ignoreSearch: r.mode === 'navigate' });
  const slow = new Promise(ok => setTimeout(ok, 4000)).then(saved).then(x => x || net);
  e.respondWith(Promise.race([net, slow]).catch(() => saved().then(x => x || Response.error())));
});
