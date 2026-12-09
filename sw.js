// Lưu sẵn file game để mở nhanh và chơi được khi mạng yếu.
const CACHE = 'gamenhe-v3'; // đổi số khi hình thay đổi để tải lại
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'assets/sprites.json', 'assets/icons.webp',
  'src/main.js', 'src/game.js', 'src/ui.js', 'src/render.js', 'src/world.js', 'src/items.js', 'src/data.js', 'src/gfx.js', 'src/assets.js', 'src/audio.js'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  // code: lấy bản mới nếu có mạng; hình: dùng bản đã lưu
  const isCode = /\.(js|html|json|webmanifest)$/.test(url.pathname) || url.pathname.endsWith('/');
  if (isCode) {
    e.respondWith(fetch(e.request).then((r) => { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
  } else {
    e.respondWith(caches.match(e.request).then((m) => m || fetch(e.request).then((r) => { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, cp)); return r; })));
  }
});
