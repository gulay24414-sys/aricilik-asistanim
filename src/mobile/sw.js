const CACHE_NAME = 'aricilik-mobile-v197';
const ASSETS = [
  './',
  './index.html',
  './mobile.css',
  './mobile.js',
  './utils.js',
  './cloudSync.js',
  './floraEngine.js',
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
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Harici API'leri (Supabase, Open-Meteo, Gemini vb.) ve yerel /api/ isteklerini ASLA önbelleğe alma
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) {
    event.respondWith(fetch(req));
    return;
  }

  // HTML / JS / CSS / JSON için Network-First (güncel sürüm anında gelir, çevrimdışında önbellek kullanılır)
  const isCodeOrDoc =
    req.mode === 'navigate' ||
    /\.(html|js|css|json)(\?.*)?$/i.test(url.pathname) ||
    url.pathname.endsWith('/');

  if (isCodeOrDoc) {
    event.respondWith(
      fetch(req, { cache: 'no-store' })
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((c) => c || caches.match('./index.html')))
    );
    return;
  }

  // Görseller/ikonlar için Cache-First
  event.respondWith(
    caches.match(req).then((cached) => {
      return (
        cached ||
        fetch(req).then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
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

self.addEventListener('push', (event) => {
  let payload = {};
  if (event.data) {
    try {
      payload = event.data.json();
    } catch (_e) {
      payload = { title: 'Arıcılık Asistanım', body: event.data.text() };
    }
  }
  const title = payload.title || '🐝 Arıcılık Asistanım';
  const body = payload.body || 'Yeni bir arılık uyarısı var. Detaylar için dokunun.';
  const targetTab = payload.tab || 'alerts';
  const targetUrl = payload.url || `./?tab=${encodeURIComponent(targetTab)}`;
  const badgeCount = payload.badgeCount != null ? Number(payload.badgeCount) : null;

  const tasks = [
    self.registration.showNotification(title, {
      body,
      icon: './icon-192.png',
      badge: './icon-192.png',
      tag: payload.tag || 'aricilik-uyari',
      renotify: true,
      requireInteraction: payload.level === 'danger',
      vibrate: [200, 100, 200],
      data: { tab: targetTab, url: targetUrl }
    })
  ];
  if (badgeCount != null && !Number.isNaN(badgeCount) && self.navigator && 'setAppBadge' in self.navigator) {
    if (badgeCount > 0) tasks.push(self.navigator.setAppBadge(badgeCount).catch(() => {}));
    else if ('clearAppBadge' in self.navigator) tasks.push(self.navigator.clearAppBadge().catch(() => {}));
  }
  event.waitUntil(Promise.all(tasks));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = event.notification.data || {};
  const targetTab = data.tab || 'alerts';
  const targetUrl = data.url || `./?tab=${encodeURIComponent(targetTab)}`;
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if ('focus' in c) {
          c.focus();
          c.postMessage({ type: 'OPEN_TAB', tab: targetTab });
          return;
        }
      }
      if (clients.openWindow) return clients.openWindow(targetUrl);
    })
  );
});
