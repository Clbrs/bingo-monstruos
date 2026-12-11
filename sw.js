/* Service worker: la app funciona sin conexión. Cambiar VERSION en cada actualización. */
'use strict';
const VERSION = 'bingo-monstruos-v1';
const FICHEROS = [
  './', 'index.html', 'estilos.css?v=1', 'monstruos.js?v=1', 'app.js?v=1',
  'manifest.webmanifest', 'iconos/icono-192.png', 'iconos/icono-512.png', 'iconos/icono-maskable-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FICHEROS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((claves) => Promise.all(claves.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(
    caches.match(e.request).then((r) => r || fetch(e.request).then((resp) => {
      if (resp.ok && resp.type === 'basic') {
        const copia = resp.clone();
        caches.open(VERSION).then((c) => c.put(e.request, copia));
      }
      return resp;
    }))
  );
});
