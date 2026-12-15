const CACHE_NAME = 'aricilik-mobile-v182';
const ASSETS = [
  './',
  './index.html',
  './mobile.css',
  './mobile.js',
  './utils.js',
  './cloudSync.js',
  './qr.js',
  './manifest.json',
  './apple-touch-icon.png',
  './icon-192.png',
  './newyear.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(fetch(event.request));
    return;
  }
  event.respondWith(
    caches.match(event.request).then((cached) => {
      return (
        cached ||
        fetch(event.request).then((res) => {
          if (res && res.status === 200 && event.request.method === 'GET') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return res;
        }).catch(() => caches.match('./index.html'))
      );
    })
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SET_BADGE' && self.navigator && 'setAppBadge' in self.navigator) {
    const cnt = Number(event.data.count || 0);
    if (cnt > 0) self.navigator.setAppBadge(cnt).catch(() => {});
    else if ('clearAppBadge' in self.navigator) self.navigator.clearAppBadge().catch(() => {});
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetTab = (event.notification.data && event.notification.data.tab) || 'alerts';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if ('focus' in c) {
          c.focus();
          c.postMessage({ type: 'OPEN_TAB', tab: targetTab });
          return;
        }
      }
      if (clients.openWindow) return clients.openWindow(`./?tab=${encodeURIComponent(targetTab)}`);
    })
  );
});
