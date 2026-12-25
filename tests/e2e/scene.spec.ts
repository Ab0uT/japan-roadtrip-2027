import { expect, test, type Page } from '@playwright/test'
import { serveHarness } from '../harness/serve.ts'

let harness: Awaited<ReturnType<typeof serveHarness>>

test.beforeAll(async () => {
  harness = await serveHarness('scene.html', test.info().parallelIndex)
})

test.afterAll(() => harness.close())

const MOTIFS = ['torii', 'lighthouse', 'boat', 'car', 'bag']
const WIDTHS = [320, 390, 768, 1023, 1024, 1440]

async function open(page: Page, width: number, theme = 'light') {
  await page.addInitScript((value) => localStorage.setItem('sanin27-theme', value), theme)
  await page.setViewportSize({ width, height: 900 })
  await page.goto(harness.url)
  await expect(page.getByRole('main')).toBeVisible()
}

const box = async (page: Page, selector: string) => (await page.locator(`${selector} >> visible=true`).boundingBox())!

test.describe('scene', () => {
  test('純裝飾，不會被報讀或取得焦點', async ({ page }) => {
    await open(page, 390)
    await expect(page.getByRole('main')).toMatchAriaSnapshot('- main')
    expect((await page.getByRole('main').ariaSnapshot()).trim()).toBe('- main')
    await expect(page.locator('main > * svg svg').first()).toBeAttached()
    await page.keyboard.press('Tab')
    await expect(page.locator('main :focus')).toHaveCount(0)
  })

  for (const theme of ['light', 'dark'])
    test(`${theme} 只顯示對應的太陽或月亮`, async ({ page }) => {
      await open(page, 390, theme)
      const [shown, hidden] = theme === 'light' ? ['sun', 'moon'] : ['moon', 'sun']
      for (const motif of MOTIFS) {
        await expect(page.locator(`#${motif} [data-part=${shown}]`)).toBeVisible()
        await expect(page.locator(`#${motif} [data-part=${hidden}]`)).toBeHidden()
      }
    })

  test('各寬度下圖案大小不變、海面鋪滿、圖案不重疊也不超出', async ({ page }) => {
    const sizes: Record<string, Set<string>> = {}
    for (const width of WIDTHS)
      for (const theme of ['light', 'dark']) {
        await open(page, width, theme)
        const light = theme === 'light' ? 'sun' : 'moon'
        for (const id of MOTIFS) {
          const frame = await box(page, `#${id}`)
          const sea = await box(page, `#${id} [data-part=sea]`)
          const item = await box(page, `#${id} [data-part=${id}]`)
          const disc = await box(page, `#${id} [data-part=${light}]`)
          const where = `${id}、${theme}、${width}px`

          expect(disc.width, where).toBeCloseTo(disc.height, 1)
          expect(sea.width, where).toBeCloseTo(frame.width, 0)
          expect(item.x, where).toBeGreaterThanOrEqual(frame.x)
          expect(item.y, where).toBeGreaterThanOrEqual(frame.y)
          expect(disc.y, where).toBeGreaterThanOrEqual(frame.y)
          expect(disc.x + disc.width, where).toBeLessThanOrEqual(frame.x + frame.width)
          expect(item.x + item.width, where).toBeLessThanOrEqual(disc.x)
          ;(sizes[id] ??= new Set()).add(`${item.width.toFixed(1)}×${item.height.toFixed(1)}`)
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      }
    for (const id of MOTIFS) expect([...sizes[id]], id).toHaveLength(1)
  })

  test('頁首依寬度換構圖，變高時只增加天空', async ({ page }) => {
    for (const width of WIDTHS) {
      await open(page, width)
      const normal = await box(page, 'header')
      const tall = await box(page, '#tall')
      await expect(page.locator('header [data-part=lighthouse]')).toBeVisible({ visible: width >= 1024 })

      const torii = await box(page, 'header [data-part=torii]')
      const sun = await box(page, 'header [data-part=sun]')
      expect(torii.x + torii.width, `鳥居與夕陽、${width}px`).toBeLessThanOrEqual(sun.x)

      for (const part of ['sun', 'sea', 'torii']) {
        const a = await box(page, `header [data-part=${part}]`)
        const b = await box(page, `#tall [data-part=${part}]`)
        expect(b.width, `${part}、${width}px`).toBeCloseTo(a.width, 0)
        expect(b.height, `${part}、${width}px`).toBeCloseTo(a.height, 0)
        expect(tall.y + tall.height - b.y, `${part}、${width}px`).toBeCloseTo(normal.y + normal.height - a.y, 0)
      }
    }
  })
})
