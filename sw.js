
/* Suma Aventura - v3 */
const VERSION = 'suma-aventura-v3.0.0';

const FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icono-192.png',
  './icono-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(VERSION)
      .then(cache => cache.addAll(FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys
        .filter(k =>
          k.startsWith('suma-aventura-') &&
          k !== VERSION
        )
        .map(k => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response.ok) {
            const copy = response.clone();

            caches.open(VERSION)
              .then(cache =>
                cache.put('./index.html', copy)
              )
              .catch(() => {});
          }

          return response;
        })
        .catch(async () =>
          (await caches.match('./index.html')) ||
          Response.error()
        )
    );

    return;
  }

  event.respondWith(
    caches.match(request).then(cached =>
      cached || fetch(request).then(response => {
        if (response.ok) {
          const copy = response.clone();

          caches.open(VERSION)
            .then(cache =>
              cache.put(request, copy)
            )
            .catch(() => {});
        }

        return response;
      })
    )
  );
});
