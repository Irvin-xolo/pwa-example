const CACHE_NAME = 'minima-pwa-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/offline.html',
  '/styles.css',
  '/app.js',
  '/manifest.json',
  '/icons/icon-192.png',
  '/icons/icon-512.png'
];

// Instalación: cachear App Shell
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

// Activación: limpiar caches viejos
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.map(key => {
        if (key !== CACHE_NAME) return caches.delete(key);
      }))
    ).then(() => self.clients.claim())
  );
});

// Estrategia de fetch:
// - Si es navegación (HTML): intentar network first -> fallback a offline.html
// - Para assets en ASSETS: cache first
// - Para otros: network first con fallback de cache
self.addEventListener('fetch', event => {
  const req = event.request;

  if (req.method !== 'GET') return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then(res => {
   
        return res;
      }).catch(() => caches.match('/offline.html'))
    );
    return;
  }

  const url = new URL(req.url);
  if (ASSETS.includes(url.pathname) || ASSETS.includes(url.pathname + '/')) {
    event.respondWith(
      caches.match(req).then(cached => cached || fetch(req).then(networkRes => {
        return caches.open(CACHE_NAME).then(cache => {
          cache.put(req, networkRes.clone());
          return networkRes;
        });
      }))
    );
    return;
  }

  event.respondWith(
    fetch(req).then(networkRes => {
      return caches.open(CACHE_NAME).then(cache => {
        cache.put(req, networkRes.clone());
        return networkRes;
      });
    }).catch(() => caches.match(req))
  );
});
