import { readdirSync, readFileSync } from 'node:fs'
import { createServer, type ServerResponse } from 'node:http'
import type { AddressInfo } from 'node:net'
import { extname, join } from 'node:path'
import { expect, test as base, type Page } from '@playwright/test'

const ROOT = join(import.meta.dirname, '../..')
const BASE = '/japan-roadtrip-2027/'
const LEGACY_CACHE = 'sanin-guide-2027-v5.2'
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.pmtiles': 'application/octet-stream',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.css': 'text/css',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
}

type Site = (file: string) => Buffer | string

const read = (...path: string[]) => readFileSync(join(ROOT, ...path))

/** 目前建置的網站 */
const current: Site = (file) => read('dist', file)

/** 線上的舊版 V5.2 */
const legacy: Site = (file) => {
  if (file === 'index.html') return read('tests/fixtures/legacy-v5.2.html')
  if (file === 'sw.js') return read('tests/fixtures/legacy-sw.js')
  return read('public', file)
}

/** 模擬之後再發布的版本：頁面標題與快取版本不同 */
const next: Site = (file) => {
  if (file === 'index.html') return read('dist', file).toString().replace(/<title>.*<\/title>/, '<title>下一版</title>')
  if (file === 'sw.js') return read('dist', file).toString().replace(/(CORE_PREFIX\}|sanin-guide-)([0-9a-f]{12})/, '$1next00000000')
  return read('dist', file)
}

/** 可切換內容與狀況的網站，回應標頭與 GitHub Pages 相同會讓瀏覽器暫存 10 分鐘。 */
class Host {
  site: Site = current
  state: 'online' | 'down' | 'hang' | 'error' = 'online'
  /** 只讓這個檔案下載失敗 */
  broken = ''
  url = ''
  /** 收到的檔案要求，依序記錄 */
  requests: string[] = []
  private waiting: ServerResponse[] = []

  private server = createServer((request, response) => {
    if (this.state === 'down') return void request.socket.destroy()
    if (this.state === 'hang') return void this.waiting.push(response)
    const { pathname } = new URL(request.url!, 'http://localhost')
    const file = pathname.slice(BASE.length) || 'index.html'
    this.requests.push(file)
    if (this.state === 'error' || file === this.broken) return void response.writeHead(503).end('unavailable')
    try {
      if (!pathname.startsWith(BASE)) throw new Error('不在部署的子路徑')
      const body = this.site(file)
      const headers = { 'content-type': TYPES[extname(file)], 'cache-control': 'max-age=600' }
      const range = /^bytes=(\d+)-(\d+)$/.exec(request.headers.range ?? '')
      if (!range) return void response.writeHead(200, headers).end(body)
      const [start, end] = [Number(range[1]), Math.min(Number(range[2]), body.length - 1)]
      response
        .writeHead(206, { ...headers, 'content-range': `bytes ${start}-${end}/${body.length}`, 'content-length': end - start + 1 })
        .end(body.slice(start, end + 1))
    } catch {
      response.writeHead(404).end('not found')
    }
  })

  async start() {
    await new Promise<void>((resolve) => this.server.listen(0, 'localhost', resolve))
    this.url = `http://localhost:${(this.server.address() as AddressInfo).port}${BASE}`
  }

  async stop() {
    this.waiting.forEach((response) => response.destroy())
    this.server.closeAllConnections()
    await new Promise((resolve) => this.server.close(resolve))
  }
}

const test = base.extend<{ host: Host }>({
  // oxlint-disable-next-line no-empty-pattern -- Playwright 規定第一個參數必須使用解構
  host: async ({}, provide) => {
    const host = new Host()
    await host.start()
    await provide(host)
    await host.stop()
  },
})

/** 地圖在背景下載，完成時間不固定，另在 FR-026 檢查 */
const MAP_CACHE = 'sanin-map'
const cacheNames = async (page: Page) => (await page.evaluate(() => caches.keys())).filter((name) => name !== MAP_CACHE)

/** 等到離線功能啟用並接管頁面，回傳核心快取名稱 */
async function ready(page: Page, except: string[] = []) {
  await expect
    .poll(
      () =>
        page
          .evaluate(async (names) => {
            const registration = await navigator.serviceWorker.getRegistration()
            const settled = registration?.active?.state === 'activated' && !registration.installing && !registration.waiting
            const core = (await caches.keys()).filter((name) => name.startsWith('sanin-guide-'))
            return Boolean(settled && navigator.serviceWorker.controller && core.length === 1 && !names.includes(core[0]))
          }, except)
          // 從舊版更新時頁面會重新載入，下一輪再檢查
          .catch(() => false),
      { message: '離線快取沒有完成' },
    )
    .toBe(true)
  return (await cacheNames(page)).find((name) => name.startsWith('sanin-guide-'))!
}

/** 開新分頁，避免沿用目前頁面已載入的內容 */
async function reopen(page: Page, url: string) {
  const fresh = await page.context().newPage()
  await fresh.goto(url)
  return fresh
}

const routeB = (page: Page) =>
  page.getByRole('radiogroup', { name: '切換路線' }).getByRole('radio', { name: 'B 完整環狀' })
const chapters = (page: Page) => page.locator('main > section[id]')

test.describe('FR-017', () => {
  test('下載完成後斷網，重新開啟仍可使用全部章節與工具', async ({ page, host }) => {
    await page.goto(host.url)
    await ready(page)
    host.state = 'down'

    for (const path of ['', 'index.html', '#fuel-self']) {
      const offline = await reopen(page, host.url + path)
      const errors: string[] = []
      offline.on('requestfailed', (request) => errors.push(request.url()))
      await expect(chapters(offline)).toHaveCount(22)
      await expect(offline.getByRole('heading', { name: '自助加油操作' })).toBeAttached()
      await routeB(offline).check()
      await expect(offline.getByRole('heading', { level: 1 })).toHaveText('玉造溫泉・神社')
      expect(errors).toEqual([])
      await offline.close()
    }
  })

  for (const [state, name] of [
    ['hang', '訊號微弱、遲遲沒有回應'],
    ['error', '伺服器故障'],
  ] as const)
    test(`${name}時改用已下載的內容`, async ({ page, host }) => {
      await page.goto(host.url)
      await ready(page)
      host.state = state
      const started = Date.now()
      const offline = await reopen(page, host.url)
      await expect(chapters(offline)).toHaveCount(22)
      expect(Date.now() - started).toBeLessThan(8000)
    })

  test('核心快取包含網站全部檔案，並可加入主畫面', async ({ page, host }) => {
    const responses: number[] = []
    page.on('response', (response) => responses.push(response.status()))
    await page.goto(host.url)
    const name = await ready(page)
    expect(responses.filter((status) => status >= 400)).toEqual([])

    const { cached, used, manifest } = await page.evaluate(async (cacheName) => {
      const cache = await caches.open(cacheName)
      const link = document.querySelector<HTMLLinkElement>('link[rel=manifest]')!.href
      const data = await (await fetch(link)).json()
      return {
        cached: (await cache.keys()).map((request) => request.url),
        used: [...document.querySelectorAll<HTMLElement>('script[src], link[href]')].map(
          (el) => (el as HTMLScriptElement).src || (el as HTMLLinkElement).href,
        ),
        manifest: {
          display: data.display as string,
          start: new URL(data.start_url, link).href,
          scope: new URL(data.scope, link).href,
          icons: data.icons.map((icon: { src: string }) => new URL(icon.src, link).href) as string[],
        },
      }
    }, name)
    expect(cached).toEqual(expect.arrayContaining([...used, ...manifest.icons, manifest.start]))
    expect(manifest).toMatchObject({ display: 'standalone', scope: host.url })
  })
})

test('title-font 離線時標題仍使用標題字型', async ({ page, host }) => {
  await page.goto(host.url)
  await ready(page)
  host.state = 'down'
  const offline = await reopen(page, host.url)
  await expect(offline.getByRole('heading', { level: 1 })).toBeVisible()
  await expect
    // 只載入畫面用到的分檔，不可有任何一個失敗
    .poll(() =>
      offline.evaluate(() => {
        const states = [...document.fonts].filter(({ family }) => family.includes('LXGW')).map(({ status }) => status)
        return { loaded: states.includes('loaded'), pending: states.some((state) => state === 'error' || state === 'loading') }
      }),
    )
    .toEqual({ loaded: true, pending: false })
})

test.describe('FR-018', () => {
  test('開過舊版的裝置，連線開啟即為新版，並保留設定', async ({ page, host }) => {
    host.site = legacy
    await page.goto(host.url)
    await expect(page.locator('#routeMode')).toBeAttached()
    expect(await ready(page)).toBe(LEGACY_CACHE)
    await page.locator('#routeMode').selectOption('full')
    // 地圖等其他快取不可被清除
    await page.evaluate(() => caches.open('sanin-map-test'))

    host.site = current
    const updated = await reopen(page, host.url)
    // V5.2 先顯示暫存的舊頁面，瀏覽器約 2 秒後才檢查更新；電腦忙碌時會更久
    await expect(updated.getByRole('radiogroup', { name: '選擇日期' })).toBeVisible({ timeout: 20_000 })
    // 原本開著的舊版分頁也換成新版
    await expect(page.getByRole('radiogroup', { name: '選擇日期' })).toBeVisible()
    await expect(routeB(updated)).toBeChecked()
    const core = await ready(updated, [LEGACY_CACHE])
    expect((await cacheNames(updated)).sort()).toEqual([core, 'sanin-map-test'].sort())

    host.state = 'down'
    const offline = await reopen(updated, host.url)
    await expect(offline.getByRole('radiogroup', { name: '選擇日期' })).toBeVisible()
  })

  test('發布新版後，連線開啟立即取得，不受瀏覽器暫存影響', async ({ page, host }) => {
    await page.goto(host.url)
    const before = await ready(page)
    // 由離線功能接管後再開一次，讓頁面進入瀏覽器暫存
    await (await reopen(page, host.url)).close()

    host.site = next
    const updated = await reopen(page, host.url)
    await expect(updated).toHaveTitle('下一版')
    await ready(updated, [before])

    host.state = 'down'
    await expect(await reopen(updated, host.url)).toHaveTitle('下一版')
  })

  test('新版有檔案下載失敗時，舊快取仍可離線使用，之後會再試', async ({ page, host }) => {
    await page.goto(host.url)
    const before = await ready(page)
    const title = await page.title()

    host.site = next
    host.broken = 'icon-512.png'
    const partial = await reopen(page, host.url)
    // 直接要求更新，等到這次安裝確定失敗
    await partial.evaluate(async () => {
      const registration = (await navigator.serviceWorker.getRegistration())!
      await registration.update().catch(() => {})
      const worker = registration.installing
      if (worker && worker.state !== 'redundant')
        await new Promise<void>((resolve) =>
          worker.addEventListener('statechange', () => worker.state === 'redundant' && resolve()),
        )
    })
    expect(await cacheNames(partial)).toEqual([before])

    host.state = 'down'
    const offline = await reopen(partial, host.url)
    await expect(offline).toHaveTitle(title)
    await expect(chapters(offline)).toHaveCount(22)

    host.state = 'online'
    host.broken = ''
    const retried = await reopen(offline, host.url)
    await expect(retried).toHaveTitle('下一版')
    await ready(retried, [before])
  })
})

test.describe('FR-026', () => {
  const DATA = 'map/route.pmtiles'
  const status = (page: Page) => page.locator('#route').getByText('地圖已可離線使用')
  const stops = (page: Page) => page.locator('#route [data-stop]')
  const mapCache = (page: Page) =>
    page.evaluate(async (name) => {
      const cache = await caches.open(name)
      return (await cache.keys()).map(({ url }) => url.split('/').at(-1)!)
    }, MAP_CACHE)

  /** 地圖不只是開啟，還要畫出離線讀取的陸地與海面 */
  async function expectMap(page: Page) {
    await expect(stops(page)).not.toHaveCount(0)
    await expect(page.locator('#route').getByRole('region', { name: /路線地圖/ })).toBeVisible()
    await expect
      .poll(async () => {
        const image = await page.locator('#route canvas').screenshot()
        return page.evaluate(async (data) => {
          const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob())
          const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d')!
          context.drawImage(bitmap, 0, 0)
          const { data: pixels } = context.getImageData(0, 0, bitmap.width, bitmap.height)
          const counts = new Map<string, number>()
          for (let i = 0; i < pixels.length; i += 4) {
            const color = pixels.slice(i, i + 3).join()
            counts.set(color, (counts.get(color) ?? 0) + 1)
          }
          // 海 #a9cfdf、陸 #fcebdd 都佔一成以上
          return ['169,207,223', '252,235,221'].every((color) => (counts.get(color) ?? 0) > pixels.length / 40)
        }, image.toString('base64'))
      })
      .toBe(true)
  }

  test('未開過地圖，斷網後仍可顯示、縮放與切換日期', async ({ page, host }) => {
    await page.goto(host.url)
    await ready(page)
    await expect(status(page)).toBeAttached()
    expect(host.requests.filter((file) => file === DATA)).toHaveLength(1)

    host.state = 'down'
    const offline = await reopen(page, `${host.url}#route`)
    await expectMap(offline)
    await expect(status(offline)).toBeVisible()
    const days = offline.getByRole('radiogroup', { name: '地圖日期' }).getByRole('radio')
    await offline.getByRole('radiogroup', { name: '地圖路線' }).getByRole('radio', { name: 'B 完整環狀' }).check()
    await days.nth(1).check()
    await expect(stops(offline)).toHaveCount(4)
    await offline.getByRole('button', { name: '放大地圖' }).click()
    await expectMap(offline)
  })

  for (const [name, find] of [
    ['地圖資料', () => DATA],
    ['地圖程式', (files: string[]) => files.find((file) => /MapCanvas.*\.js$/.test(file))!],
  ] as const)
    test(`${name}下載失敗不影響其他章節，下次開啟會再試`, async ({ page, host }) => {
      host.broken = find(readdirSync(join(ROOT, 'dist/assets')).map((file) => `assets/${file}`))
      await page.goto(host.url)
      await ready(page)
      await expect.poll(() => host.requests).toContain(host.broken)

      host.state = 'down'
      const offline = await reopen(page, `${host.url}#route`)
      await expect(chapters(offline)).toHaveCount(22)
      await expect(offline.locator('#route').getByRole('status').filter({ hasText: /地圖/ })).toBeVisible()
      await expect(offline.getByRole('list', { name: '地圖站點' }).getByRole('listitem')).toHaveCount(3)
      await expect(status(offline)).toHaveCount(0)

      host.state = 'online'
      host.broken = ''
      const retried = await reopen(offline, host.url)
      await expect(status(retried)).toBeAttached()
      host.state = 'down'
      await expectMap(await reopen(retried, `${host.url}#route`))
    })

  test('網站改版時不重新下載未變更的地圖', async ({ page, host }) => {
    await page.goto(host.url)
    const before = await ready(page)
    await expect(status(page)).toBeAttached()
    const files = await mapCache(page)

    host.site = next
    host.requests = []
    const updated = await reopen(page, host.url)
    await ready(updated, [before])
    await expect(status(updated)).toBeAttached()
    expect(await mapCache(updated)).toEqual(files)
    expect(host.requests.filter((file) => file === DATA || /MapCanvas|maplibre/.test(file))).toEqual([])
  })

  test('地圖有新版時只下載變更的檔案，完成後移除舊版', async ({ page, host }) => {
    await page.goto(host.url)
    const before = await ready(page)
    await expect(status(page)).toBeAttached()
    const files = await mapCache(page)

    host.site = (file) => (file === 'sw.js' ? next(file).toString().replace(/route\.pmtiles\?v=\w+/, 'route.pmtiles?v=new') : next(file))
    host.requests = []
    const updated = await reopen(page, host.url)
    await ready(updated, [before])
    await expect
      .poll(async () => (await mapCache(updated)).toSorted())
      .toEqual(files.map((file) => file.replace(/\?v=\w+/, '?v=new')).toSorted())
    expect(host.requests.filter((file) => /^map\/|MapCanvas|maplibre/.test(file))).toEqual([DATA])
  })
})
