/* Service worker: la app funciona sin conexión. Cambiar VERSION en cada actualización. */
'use strict';
const VERSION = 'bingo-monstruos-v4';
const FICHEROS = [
  './', 'index.html', 'estilos.css?v=4', 'monstruos.js?v=4', 'app.js?v=4',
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
  // La página se pide primero a la red (para recibir las actualizaciones) y, sin conexión, a la caché.
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request).then((resp) => {
        if (resp.ok) { const copia = resp.clone(); caches.open(VERSION).then((c) => c.put('index.html', copia)); }
        return resp;
      }).catch(() => caches.match('index.html').then((r) => r || caches.match('./')))
    );
    return;
  }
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
