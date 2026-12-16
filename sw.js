// Lưu toàn bộ ứng dụng vào máy để chạy offline
const CACHE = 'docpdf-v3';
const FILES = ["./", "index.html", "pdf.min.js", "pdf.worker.min.js", "manifest.json", "icon-180.png", "icon-512.png"];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Trang chính: lấy bản mới nếu có mạng (để nhận cập nhật), mất mạng thì dùng bản đã lưu
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(k => k.put('index.html', c)); return r; })
        .catch(() => caches.match('index.html'))
    );
    return;
  }
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(r => r || fetch(e.request).then(res => {
    if (res.ok) { const c = res.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); }
    return res;
  })));
});
