'use strict';

const CACHE_NAME = '__CACHE_NAME__';
const PRECACHE = __PRECACHE__;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(PRECACHE);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith('mykkcode-') && k !== CACHE_NAME).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return; // network only

  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      // Serve the cached app shell for both "/" and "/pair/<token>" launches.
      const cached = await cache.match('/');
      const network = fetch(req).then(async (res) => {
        if (res && res.ok) await cache.put('/', res.clone());
        return res;
      }).catch(() => null);
      if (cached) {
        event.waitUntil(network.catch(() => null));
        return cached;
      }
      const res = await network;
      return res || new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
    })());
    return;
  }

  if (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/icons/')) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const hit = await cache.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res && res.ok) cache.put(req, res.clone()).catch(() => {});
      return res;
    })());
  }
});

self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    try { data = { title: 'ICODE', body: event.data ? event.data.text() : '' }; } catch {}
  }
  const title = data.title || 'ICODE';
  const options = {
    body: data.body || 'OpenCode 有新动态',
    icon: data.icon || '/icons/icon-192.png',
    badge: data.badge || '/icons/icon-192.png',
    tag: data.tag || ('mykkcode-' + (data.deviceId || '') + '-' + Date.now()),
    renotify: true,
    data: {
      url: data.url || '/',
      sessionId: data.sessionId || '',
      deviceId: data.deviceId || ''
    }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil((async () => {
    const clientList = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    const sameOrigin = clientList.filter((c) => {
      try { return new URL(c.url).origin === self.location.origin; } catch { return false; }
    });
    if (sameOrigin.length) {
      const client = sameOrigin[0];
      try { client.postMessage({ type: 'navigate', url: target }); } catch {}
      try { await client.focus(); return; } catch {}
    }
    if (clients.openWindow) await clients.openWindow(target);
  })());
});
