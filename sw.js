// Tam Quoc Linh Hon PWA service worker.
// Network-first for the game document/scripts so players never get stuck on an
// old build; cache-first for static assets. Save data (localStorage) untouched.
const scope = self.registration.scope;
const cacheName = 'linh-hon-pwa-v1-' + scope;
const indexUrl = new URL('index.html', scope).href;
const precache = ['index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'icon-180.png'];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(cacheName);
    await Promise.allSettled(precache.map(async (p) => {
      const url = new URL(p, scope).href;
      const res = await fetch(url, { cache: 'reload' });
      if (res.ok) await c.put(url, res);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) {
      if (k.startsWith('linh-hon-pwa-') && k.endsWith(scope) && k !== cacheName) await caches.delete(k);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(scope) || r.headers.has('range')) return;
  const url = new URL(r.url);
  const isIndex = r.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');
  const isGameFile = isIndex || /\.(?:html|js|json|webmanifest)$/.test(url.pathname);

  e.respondWith((async () => {
    const c = await caches.open(cacheName).catch(() => null);
    if (!c) return fetch(r);

    if (isGameFile) {
      // Network-first: always try the fresh build, fall back to cache offline.
      const cacheKey = isIndex ? indexUrl : r.url;
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 6000);
      try {
        const fresh = await fetch(r, { cache: 'no-store', signal: ctrl.signal });
        if (fresh.ok) { try { await c.put(cacheKey, fresh.clone()); } catch {} return fresh; }
        return (await c.match(cacheKey)) || fresh;
      } catch {
        return (await c.match(cacheKey)) || (isIndex ? await c.match(indexUrl) : null) || Response.error();
      } finally {
        clearTimeout(timer);
      }
    }

    // Static assets: cache-first, fill cache on first fetch.
    const hit = await c.match(r, { ignoreSearch: true }).catch(() => null);
    if (hit) return hit;
    const res = await fetch(r);
    if (res.ok) { try { await c.put(r, res.clone()); } catch {} }
    return res;
  })());
});
