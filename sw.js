/**
 * sw.js
 * Service Worker do Guia Clínico do Internato (v3.12.0 - Sessão 24: Design System Completo, Modo Estudo & PWA Offline)
 * PWA Offline First completo: Farmacoterapia, Bulário, Calculadoras, Protocolos, Listas Oficiais e Modo Estudo.
 */

const CACHE_NAME = 'guia-clinico-v3.12.1'; // ou v3.13.0

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css',
  './js/app.js',
  './js/estudar.js',
  './js/assistente-ia.js',
  './js/seguranca-medicamentosa.js',
  './js/listas-oficiais.js',
  './js/prescritor-esus.js',
  './js/interacoes-stabilis.js',
  './js/calculadoras-ubs.js',
  './js/documentos-ubs.js',
  './js/evolucao-soap.js',
  './js/farmaco-index.js',
  './js/farmacoterapia.js',
  './js/guias-sus.js',
  './js/modelos-consulta.js',
  './data/schema-ubs.js',
  './data/metadados-listas.js',
  './data/rename-limpo.js',
  './data/bulario-ubs.js',
  './data/bulario-lotes.js',
  './data/bulario-completo.js',
  './data/conferidos.js',
  './data/enriquecer-bulario.js',
  './data/doencas-ubs.js',
  './data/remume-tubarao.js',
  './data/rename-2024.js',
  './data/reme-ceaf-sc.js',
  './data/catalogo-mestre.js',
  './data/condicoes-vocab.js',
  './data/modelos-evolucao.js',
  './data/casos-clinicos-estudo.js',
  './data/protocolos-doses-pediatricas.js',
  './data/monografias-metadados.js',
  './data/matriz-cobertura-aps.js',
  './data/farmaco-classes.js',
  './data/farmaco-classes-1.js',
  './data/farmaco-classes-2.js',
  './data/farmacos-extras.js',
  './data/doencas-compendio.js',
  './data/doencas-compendio-1.js',
  './data/doencas-compendio-2.js',
  './data/doencas-compendio-3.js',
  './data/doencas-compendio-4.js',
  './data/guia-remume.js',
  './data/farmacoterapia-bidirecional.js',
  './data/guias-texto.js'
];

const OPTIONAL_ASSETS = [
  './data/bulario/cardiovascular.js',
  './data/bulario/antimicrobianos.js',
  './data/bulario/endocrino-metabolico.js',
  './data/bulario/saude-mental-neuro.js',
  './data/bulario/respiratorio-alergia.js',
  './data/bulario/analgesia-inflamacao.js',
  './data/bulario/gastro-suporte.js',
  './data/bulario/gineco-obstetricia-topicos.js',
  './data/bulario/remume-complementar.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await Promise.allSettled(
        CORE_ASSETS.map((url) =>
          fetch(url, { cache: 'reload' }).then((res) => {
            if (res && res.ok) return cache.put(url, res);
            throw new Error(`Falha ao cachear ${url}: ${res && res.status}`);
          })
        )
      );

      await Promise.allSettled(
        OPTIONAL_ASSETS.map((url) =>
          fetch(url)
            .then((res) => {
              if (res && res.ok) return cache.put(url, res);
            })
            .catch(() => {})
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
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // Requisições externas (APIs de terceiros, backends de IA) nunca devem ser interceptadas pelo cache local
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy));
          }
          return response;
        })
        .catch(() =>
          caches.match(request).then((cached) => cached || caches.match('./index.html'))
        )
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const fetchPromise = fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.ok) {
            const copy = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return networkResponse;
        })
        .catch(() => cached);

      return cached || fetchPromise;
    })
  );
});
