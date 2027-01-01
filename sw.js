/* Macht das Spiel offline spielbar. Mit Internet kommt immer die neueste Fassung, sonst die gespeicherte. */
const LAGER = 'dracheninsel-2';
const DATEIEN = ['./', 'index.html', 'manifest.webmanifest', 'css/stil.css', 'lib/three.min.js', 'js/fragen.js', 'js/modelle.js', 'js/welten.js', 'js/spiele.js', 'js/hoehle.js', 'js/app.js',
  'schrift/baloo-2-latin-500-normal.woff2', 'schrift/baloo-2-latin-700-normal.woff2', 'schrift/baloo-2-latin-800-normal.woff2', 'symbole/symbol-180.png', 'symbole/symbol-192.png', 'symbole/symbol-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(LAGER).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('dracheninsel-') && n !== LAGER).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(a => { if (a.ok) { const k = a.clone(); e.waitUntil(caches.open(LAGER).then(c => c.put(e.request, k))); } return a; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
