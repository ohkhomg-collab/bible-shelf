// 저장해 둔 화면을 바로 열고, 새 버전은 뒤에서 받아 다음에 열 때 보여준다
const CACHE = 'bible-shelf-app-1';
const FILES = ['./', 'manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('bible-shelf-app-') && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith('http')) return;
  const nav = e.request.mode === 'navigate', key = nav ? './' : e.request;
  e.respondWith(caches.open(CACHE).then(async c => {
    const old = await c.match(key);
    const fresh = fetch(nav ? new Request('./', { cache: 'no-cache' }) : e.request).then(async r => {
      if (r.ok || r.type === 'opaque') await c.put(key, r.clone());
      return r;
    });
    if (old) { e.waitUntil(fresh.catch(() => {})); return old; }
    return fresh;
  }));
});
