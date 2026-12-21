const CACHE_NAME = 'stage-gate-offline-v1797864281142';

const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/topics-data.js',
  '/manifest.json',
  '/vendor/tailwindcss.js',
  '/vendor/marked.min.js',
  '/vendor/highlight.min.js',
  '/vendor/sql.min.js',
  '/vendor/github-dark.min.css',
  '/vendor/lucide.min.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith('stage-gate-offline-') && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

async function staleWhileRevalidate(request, event) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request, { ignoreSearch: true });

  const networkPromise = fetch(request).then((networkRes) => {
    if (networkRes && networkRes.ok) {
      cache.put(request, networkRes.clone());
    }
    return networkRes;
  }).catch(() => cached);

  if (cached) {
    event.waitUntil(networkPromise);
    return cached;
  }
  return networkPromise;
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      staleWhileRevalidate(new Request('/index.html'), event)
        .catch(() => caches.match('/index.html', { ignoreSearch: true }))
    );
    return;
  }

  if (url.pathname.startsWith('/vendor/')) {
    event.respondWith(
      caches.match(req, { ignoreSearch: true }).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        });
      })
    );
    return;
  }

  event.respondWith(staleWhileRevalidate(req, event));
});
