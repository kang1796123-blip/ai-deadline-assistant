// 화면 파일만 캐시해서 오프라인에서도 저장한 마감을 볼 수 있게 한다. /api 요청은 캐시하지 않는다.
const CACHE = 'ais-v3';
const SHELL = ['/', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  // 화면은 네트워크 우선(새 버전 반영), 실패하면 캐시
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok && (e.request.mode === 'navigate' || SHELL.includes(url.pathname))) {
        const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request.mode === 'navigate' ? '/' : e.request, copy));
      }
      return r;
    }).catch(() => caches.match(e.request.mode === 'navigate' ? '/' : e.request))
  );
});
