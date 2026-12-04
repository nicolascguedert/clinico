/**
 * sw.js
 * Service Worker Offline-First para GitHub Pages (UBS v2.3)
 */

const CACHE_NAME = 'ubs-guia-clinico-v2.3.0';

const APP_SHELL_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css',
  './js/app.js',
  './js/listas-oficiais.js',
  './js/interacoes-stabilis.js',
  './js/prescritor-esus.js',
  './data/remume-tubarao.js',
  './data/reme-ceaf-sc.js',
  './data/rename-2024.js',
  './data/bulario-ubs.js',
  './data/doencas-ubs.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      // allSettled garante instalação mesmo se algum arquivo opcional ainda não existir
      await Promise.allSettled(
        APP_SHELL_ASSETS.map((url) =>
          cache.add(new Request(url, { cache: 'reload' }))
        )
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((oldKey) => caches.delete(oldKey))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((cachedResponse) => {
      const fetchPromise = fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(request, responseClone);
            });
          }
          return networkResponse;
        })
        .catch(() => null);

      if (cachedResponse) {
        return cachedResponse;
      }

      return fetchPromise.then((networkResponse) => {
        if (networkResponse) return networkResponse;

        if (request.mode === 'navigate') {
          return caches.match('./index.html');
        }

        return new Response('Recurso indisponível offline.', {
          status: 503,
          statusText: 'Offline'
        });
      });
    })
  );
});