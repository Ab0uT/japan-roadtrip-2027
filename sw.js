// Service Worker 範本。建置時由 vite.config.ts 填入版本與檔案清單，輸出為 dist/sw.js。
const CACHE = 'sanin-guide-__CACHE_VERSION__'
const FILES = __PRECACHE_FILES__

self.addEventListener('install', (event) => {
  // cache: 'reload' 略過 HTTP 快取，避免新版快取存到舊的 index.html
  const requests = FILES.map((file) => new Request(file, { cache: 'reload' }))
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(requests))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith('sanin-guide-') && key !== CACHE).map((key) => caches.delete(key)),
      ))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return

  // 頁面優先走網路，離線時才用快取
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match('./index.html', { ignoreVary: true })))
    return
  }
  event.respondWith(caches.match(request, { ignoreVary: true }).then((cached) => cached || fetch(request)))
})
