import { readFileSync } from 'node:fs'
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
  private waiting: ServerResponse[] = []

  private server = createServer((request, response) => {
    if (this.state === 'down') return void request.socket.destroy()
    if (this.state === 'hang') return void this.waiting.push(response)
    const { pathname } = new URL(request.url!, 'http://localhost')
    const file = pathname.slice(BASE.length) || 'index.html'
    if (this.state === 'error' || file === this.broken) return void response.writeHead(503).end('unavailable')
    try {
      if (!pathname.startsWith(BASE)) throw new Error('不在部署的子路徑')
      const body = this.site(file)
      response.writeHead(200, { 'content-type': TYPES[extname(file)], 'cache-control': 'max-age=600' }).end(body)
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

const cacheNames = (page: Page) => page.evaluate(() => caches.keys())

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
    const result = await partial.evaluate(async () => {
      const registration = (await navigator.serviceWorker.getRegistration())!
      await registration.update().catch(() => {})
      const worker = registration.installing
      if (worker && worker.state !== 'redundant')
        await new Promise<void>((resolve) =>
          worker.addEventListener('statechange', () => worker.state === 'redundant' && resolve()),
        )
      return caches.keys()
    })
    expect(result).toEqual([before])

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
