// Service Worker 範本。建置時由 vite.config.ts 填入版本與檔案清單，輸出為 dist/sw.js。

// 核心快取：頁面、樣式與所有章節，每次建置換新。舊版網站也使用這個前綴，更新後會一併清除。
const CORE_PREFIX = 'sanin-guide-'
const CORE = `${CORE_PREFIX}cfe8a3455820`
const FILES = [
  "./assets/index-CM71p4H7.css",
  "./assets/index-tSeDCauH.js",
  "./assets/title-chinese-traditional-j6WwSfSM.woff2",
  "./icon-192.png",
  "./icon-512.png",
  "./index.html",
  "./manifest.webmanifest",
  "./title-font-LICENSE.txt"
]

// 地圖快取：地圖程式與資料。名稱不隨建置改變，網站改版時只下載有變更的檔案
const MAP = 'sanin-map'
const MAP_FILES = [
  "./assets/MapCanvas-Bp8PX4d-.css",
  "./assets/MapCanvas-CpGGsKqv.js",
  "./assets/maplibre-gl-BGCpBlRE.js",
  "./assets/maplibre-gl-worker-CLgqgpg1.mjs",
  "./map/route.pmtiles?v=0bf8547ab31c"
]

// V5.2 的快取名稱。V5.2 會直接使用瀏覽器暫存的頁面，發布新版後約 10 分鐘內仍可能顯示舊版
const LEGACY = 'sanin-guide-2027-v5.2'

// 訊號微弱時，超過這個時間就先顯示已下載的內容
const PAGE_TIMEOUT_MS = 4000

async function install() {
  const cache = await caches.open(CORE)
  try {
    // cache: 'reload' 略過 HTTP 快取，避免新版快取存到舊的檔案
    await cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' })))
  } catch (error) {
    // 任何一個檔案失敗就放棄這次更新，舊快取維持可用，下次開啟再試
    await caches.delete(CORE)
    throw error
  }
  await self.skipWaiting()
}

async function activate() {
  const names = await caches.keys()
  await Promise.all(names.filter((name) => name.startsWith(CORE_PREFIX) && name !== CORE).map((name) => caches.delete(name)))
  await self.clients.claim()

  if (names.includes(LEGACY)) {
    // 從 V5.2 換過來的這一次，重新載入開著的頁面。不可等待完成：載入頁面須等 activate 結束
    const pages = await self.clients.matchAll({ type: 'window' })
    for (const page of pages) page.navigate(page.url).catch(() => {})
  }
}

let downloading

/** 下載缺少的地圖檔案。中途失敗時保留已完成的部分，下次開啟網站再繼續。 */
function downloadMap() {
  downloading ??= (async () => {
    const cache = await caches.open(MAP)
    for (const file of MAP_FILES) {
      if (await cache.match(file)) continue
      const response = await fetch(file, { cache: 'no-cache' })
      if (response.status !== 200) throw new Error(`${file}：${response.status}`)
      await cache.put(file, response)
    }
    // 新版齊全後才移除舊版
    const wanted = new Set(MAP_FILES.map((file) => new URL(file, self.location.href).href))
    for (const request of await cache.keys()) if (!wanted.has(request.url)) await cache.delete(request)
  })().finally(() => {
    downloading = undefined
  })
  return downloading
}

/** 核心完成後由頁面要求下載地圖，完成時通知該頁面。 */
async function prepareMap(page) {
  try {
    await downloadMap()
    page?.postMessage('map-ready')
  } catch (error) {
    console.warn('地圖尚未下載完成，下次開啟網站時再試：', error)
  }
}

/** 地圖資料每次只讀取一小段，須從完整檔案切出來回應。 */
async function slice(response, range) {
  const [, first, last] = /^bytes=(\d+)-(\d*)$/.exec(range) ?? []
  if (!first) return response
  const blob = await response.blob()
  const start = Number(first)
  const end = Math.min(last ? Number(last) : Infinity, blob.size - 1)
  if (start > end) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${blob.size}` } })

  const headers = new Headers({
    'content-type': 'application/octet-stream',
    'content-length': String(end - start + 1),
    'content-range': `bytes ${start}-${end}/${blob.size}`,
  })
  const etag = response.headers.get('etag')
  if (etag) headers.set('etag', etag)
  return new Response(blob.slice(start, end + 1), { status: 206, headers })
}

/** 核心以外的檔案：先用已下載的目前版本，再用網路；離線時改用舊版地圖。 */
async function openFile(request) {
  const cached = await fromCore(request)
  if (cached) return cached

  const cache = await caches.open(MAP)
  const { pathname } = new URL(request.url)
  const file = MAP_FILES.find((name) => new URL(name, self.location.href).pathname === pathname)
  if (!file) return fetch(request)

  const range = request.headers.get('range')
  const respond = (response) => (range ? slice(response, range) : response)
  const current = await cache.match(file, { ignoreVary: true })
  if (current) return respond(current)
  try {
    return await fetch(request)
  } catch (error) {
    const older = await cache.match(request.url, { ignoreSearch: true, ignoreVary: true })
    if (older) return respond(older)
    throw error
  }
}

async function fromCore(request) {
  const cache = await caches.open(CORE)
  return cache.match(request, { ignoreVary: true })
}

/** 頁面優先使用網路上的最新版；離線、伺服器故障或等候過久時使用已下載的內容。 */
async function openPage(request) {
  // no-cache：向伺服器確認是否有新版，不直接使用瀏覽器暫存的頁面
  const network = fetch(request, { cache: 'no-cache' })
  const cached = await fromCore('./index.html')
  if (!cached) return network

  const latest = network.then((response) => (response.status >= 500 ? cached : response)).catch(() => cached)
  const timeout = new Promise((resolve) => setTimeout(resolve, PAGE_TIMEOUT_MS, cached))
  return Promise.race([latest, timeout])
}

self.addEventListener('install', (event) => event.waitUntil(install()))
self.addEventListener('activate', (event) => event.waitUntil(activate()))

self.addEventListener('message', (event) => {
  if (event.data === 'download-map') event.waitUntil(prepareMap(event.source))
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return

  event.respondWith(request.mode === 'navigate' ? openPage(request) : openFile(request))
})
