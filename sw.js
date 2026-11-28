// Ghar Khata service worker. Files badalne par VERSION badha dein.
const VERSION = 'gk-v1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];
const CDN = ['https://www.gstatic.com/firebasejs/', 'https://cdnjs.cloudflare.com/', 'https://fonts.googleapis.com/', 'https://fonts.gstatic.com/'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('gk-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
function save(req, res){
  if(res.ok || res.type === 'opaque'){ const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
  return res;
}
self.addEventListener('fetch', e => {
  const req = e.request;
  if(req.method !== 'GET') return;
  const own = new URL(req.url).origin === self.location.origin;
  if(own){
    // Apni files: pehle internet (naya update turant mile), na ho to cache
    e.respondWith(fetch(req).then(r => save(req, r)).catch(() =>
      caches.match(req, {ignoreSearch:true}).then(r => r || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
  } else if(CDN.some(p => req.url.startsWith(p))){
    // Libraries aur fonts: pehle cache
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(n => save(req, n))));
  }
  // Firebase data requests ko chheda nahi jaata
});
