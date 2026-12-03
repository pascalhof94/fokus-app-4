/* Büro-App Stufe 1 (03.12.2026) — Service Worker der Büro-App
   Eigener Bereich: Registrierung mit scope './buero' (gilt für buero.html und den Ordner buero/), eigener Cache-Name buero1-….
   Der Worker der Fokus App (sw.js, scope './', Caches fokus4-…) bleibt unberührt; dieser Worker löscht nur Caches mit buero1-.
   Network-first wie die Fokus App: online immer frisch, offline aus dem Cache. Anfragen an den Dienst gehen am Worker vorbei. */
'use strict';

const CACHE = 'buero1-stufe1-2';
const ASSETS = [
  './buero.html', './index.html',
  './buero/laden.js', './buero/buero.js', './buero/mittelteile.js', './buero/huelle.css', './buero/buero.css', './buero/manifest.json',
  './buero/icon-192.png', './buero/icon-512.png', './buero/icon.svg', './buero/apple-touch-icon.png', './buero/favicon-32.png',
  './bausteine/gemeinsam.js', './bausteine/gemeinsam.css'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.indexOf('buero1-') === 0 && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res; })
      .catch(() => caches.match(e.request).then(hit => hit || caches.match('./buero.html')))
  );
});
