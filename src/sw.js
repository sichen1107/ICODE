'use strict';

const CACHE_NAME = '__CACHE_NAME__';
const PRECACHE = __PRECACHE__;
const BADGE_DB = 'mykkcode-badge-v1';
const BADGE_STORE = 'devices';

function openBadgeDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(BADGE_DB, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(BADGE_STORE)) db.createObjectStore(BADGE_STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function readBadgeMap() {
  return openBadgeDb().then((db) => new Promise((resolve, reject) => {
    const tx = db.transaction(BADGE_STORE, 'readonly');
    const store = tx.objectStore(BADGE_STORE);
    const map = {};
    const req = store.openCursor();
    req.onsuccess = () => {
      const cur = req.result;
      if (cur) {
        map[String(cur.key)] = Number(cur.value) || 0;
        cur.continue();
      }
    };
    tx.oncomplete = () => { db.close(); resolve(map); };
    tx.onerror = () => { db.close(); reject(tx.error); };
    tx.onabort = () => { db.close(); reject(tx.error); };
  }));
}

function mutateBadgeMap(updater) {
  return openBadgeDb().then((db) => new Promise((resolve, reject) => {
    const tx = db.transaction(BADGE_STORE, 'readwrite');
    const store = tx.objectStore(BADGE_STORE);
    const map = {};
    const req = store.openCursor();
    req.onsuccess = () => {
      const cur = req.result;
      if (cur) {
        map[String(cur.key)] = Number(cur.value) || 0;
        cur.continue();
        return;
      }
      try {
        const next = updater(map) || {};
        store.clear();
        for (const [k, v] of Object.entries(next)) {
          const n = Math.max(0, Math.floor(Number(v) || 0));
          if (n > 0) store.put(n, k);
        }
      } catch (e) {
        try { tx.abort(); } catch {}
        reject(e);
      }
    };
    req.onerror = () => reject(req.error);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
    tx.onabort = () => { db.close(); reject(tx.error); };
  }));
}

async function applyAppBadge(count) {
  try {
    const nav = typeof self.navigator !== 'undefined' ? self.navigator : null;
    if (!nav) return;
    if (count > 0 && typeof nav.setAppBadge === 'function') {
      await nav.setAppBadge(count);
    } else if (count <= 0 && typeof nav.clearAppBadge === 'function') {
      await nav.clearAppBadge();
    }
  } catch {}
}

async function notifyBadgeClients(total) {
  try {
    const cls = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of cls) {
      try { c.postMessage({ type: 'badge-count', count: total }); } catch {}
    }
  } catch {}
}

async function applyStoredBadgeCount() {
  try {
    const map = await readBadgeMap();
    const total = Object.values(map).reduce((sum, n) => sum + (Number(n) || 0), 0);
    await applyAppBadge(total);
    await notifyBadgeClients(total);
    return total;
  } catch {
    return 0;
  }
}

async function updateBadgeForDevice(deviceId, count) {
  try {
    await mutateBadgeMap((map) => {
      map[deviceId] = Math.max(0, Math.floor(Number(count) || 0));
      return map;
    });
  } catch {}
  return applyStoredBadgeCount();
}

async function syncBadgeCounts(counts, knownIds) {
  try {
    await mutateBadgeMap((existing) => {
      const next = {};
      if (Array.isArray(knownIds)) {
        for (const id of knownIds) {
          if (Object.prototype.hasOwnProperty.call(existing, id)) next[id] = existing[id];
        }
      } else {
        Object.assign(next, existing);
      }
      if (counts && typeof counts === 'object') {
        for (const [id, val] of Object.entries(counts)) {
          if (typeof val === 'number' && Number.isFinite(val)) {
            next[id] = Math.max(0, Math.floor(val));
          }
        }
      }
      return next;
    });
  } catch {}
  return applyStoredBadgeCount();
}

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
  const tasks = [self.registration.showNotification(title, options)];
  if (typeof data.badgeCount === 'number' && data.deviceId) {
    tasks.push(updateBadgeForDevice(String(data.deviceId), data.badgeCount));
  }
  event.waitUntil(Promise.all(tasks));
});

self.addEventListener('message', (event) => {
  const data = event.data || {};
  let task = null;
  if (data.type === 'badge-sync') {
    task = syncBadgeCounts(data.counts || {}, data.knownIds).catch(() => {});
  } else if (data.type === 'badge-clear') {
    task = mutateBadgeMap(() => ({})).then(applyStoredBadgeCount).catch(() => {});
  }
  if (task) {
    try {
      if (typeof event.waitUntil === 'function') event.waitUntil(task);
    } catch {}
  }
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
