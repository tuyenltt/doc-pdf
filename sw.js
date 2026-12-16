// Lưu toàn bộ ứng dụng vào máy để chạy offline
const CACHE = 'docpdf-v11';
const DICT_CACHE = 'docpdf-dict-1';   // từ điển để riêng, cập nhật app không phải tải lại
const FILES = ['./', 'index.html', 'pdf.min.js', 'pdf.worker.min.js', 'manifest.json', 'icon-180.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    await (await caches.open(CACHE)).addAll(FILES);
    const dc = await caches.open(DICT_CACHE);
    if (!(await dc.match('dict.gz'))) { try { await dc.add('dict.gz'); } catch (err) {} }
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== DICT_CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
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
    if (res.ok) { const c = res.clone(); caches.open(e.request.url.endsWith('dict.gz') ? DICT_CACHE : CACHE).then(k => k.put(e.request, c)); }
    return res;
  })));
});
