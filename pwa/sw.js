// Guarda o app para abrir sem internet. Com internet, busca sempre a versão nova primeiro.
// O build troca o marcador de versão abaixo por um código do HTML, então cada versão nova apaga o cache antigo.
const CACHE = 'virada15-__VERSION__';
const FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
// cache 'reload'/'no-cache': passa por cima do cache do navegador (o Pages guarda 10 min), senão a "versão nova" vinha velha.
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request;
  if (q.method !== 'GET' || new URL(q.url).origin !== location.origin) return;
  e.respondWith(fetch(q.url, { cache: 'no-cache' })
    .then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(q, copy)); } return r; })
    .catch(() => caches.match(q, { ignoreSearch: true })
      .then(r => r || (q.mode === 'navigate' ? caches.match('./') : null))
      .then(r => r || Response.error())));
});
