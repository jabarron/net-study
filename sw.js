/* Offline support: try the network first, fall back to the last copy. */
const CACHE = 'netstudy-v5';
const FILES = ['./', 'index.html', 'css/styles.css', 'js/content/blocks.js', 'js/content/block1.js', 'js/content/block2.js', 'js/content/block3.js', 'js/content/block4.js', 'js/content/block5.js', 'js/content/block6.js', 'js/content/block7.js', 'js/content/course.js', 'js/cli.js', 'js/exercises.js', 'js/drills.js', 'js/app.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('netstudy-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
