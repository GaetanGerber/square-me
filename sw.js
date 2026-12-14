// Service worker : met l'app en cache pour un usage 100 % hors ligne.
// La version vient de version.js (source unique).
importScripts('version.js');
const VERSION = 'renfo-v' + self.APP_VERSION;
const FILES = ['./', 'index.html', 'version.js', 'app.js', 'data.js', 'manifest.json', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Réseau d'abord (pour récupérer les mises à jour), cache en secours hors ligne
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // délai max 2,5 s : si le réseau traîne (salle de sport…), on sert le cache
  const timeout = new Promise((_, rej) => setTimeout(() => rej('timeout'), 2500));
  e.respondWith(
    Promise.race([fetch(e.request, { cache: 'no-cache' }), timeout])  // no-cache : revalide toujours auprès du serveur.then(res => {
      if (res.ok && new URL(e.request.url).origin === location.origin) {
        const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});
