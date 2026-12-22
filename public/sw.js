// Keeps the shell so the app opens quickly. Private data (/api, /media) is never cached.
const C = 'suku-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== C).map((x) => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener('fetch', (e) => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api') || u.pathname.startsWith('/media') || u.pathname === '/ws') return;
  if (u.pathname.startsWith('/assets/')) { e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then((n) => { if (n.ok) { const c = n.clone(); caches.open(C).then((k) => k.put(e.request, c)); } return n; }))); return; }
  e.respondWith(fetch(e.request).then((n) => { if (n.ok && e.request.mode === 'navigate') { const c = n.clone(); caches.open(C).then((k) => k.put('/', c)); } return n; }).catch(() => caches.match(e.request.mode === 'navigate' ? '/' : e.request).then((r) => r || Response.error()))); });
self.addEventListener('notificationclick', (e) => { e.notification.close(); e.waitUntil(clients.matchAll({ type: 'window' }).then((w) => (w[0] ? w[0].focus() : clients.openWindow('/')))); });
