'use strict';
/* Hält das Programm auf dem Gerät bereit, damit es ohne Internet startet. Noten kommen hier nie vorbei.
   build.cjs setzt die Kennung der Fassung und die Dateiliste ein. */
const CACHE = 'mymusicscores-17ecc8b372b1';
const FILES = ["./","apple-touch-icon.png","manifest.webmanifest","symbol-192.png","symbol-512.png"];

/* cache: 'reload' umgeht den Zwischenspeicher des Browsers, sonst käme nach einem Update die alte Seite wieder */
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' })))));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) if (name.startsWith('mymusicscores-') && name !== CACHE) await caches.delete(name);
      await self.clients.claim();
    })(),
  );
});

/* Die Seite schickt das, wenn die neue Fassung starten soll */
self.addEventListener('message', (event) => {
  if (event.data === 'activate') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const hit = await cache.match(event.request.mode === 'navigate' ? './' : event.request, { ignoreSearch: true });
      return hit || fetch(event.request);
    })(),
  );
});
