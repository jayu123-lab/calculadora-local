'use strict';
const prefix = 'calculadora-local-';
const version = prefix + '1';
const shell = new URL('./index.html', self.location);
const assets = ['index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png']
  .map(path => new URL(path, self.location).href);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache => cache.addAll(assets)));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== version) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const scope = new URL(self.registration.scope);
  const openingApp = event.request.mode === 'navigate' &&
    url.origin === scope.origin && (url.pathname === scope.pathname || url.pathname === shell.pathname);
  const key = openingApp ? shell.href : url.href;
  if (!assets.includes(key)) return;
  event.respondWith(caches.open(version).then(async cache => (
    (await cache.match(key)) ?? fetch(event.request)
  )));
});

