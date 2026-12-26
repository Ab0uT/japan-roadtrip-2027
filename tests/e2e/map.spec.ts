import { expect, test, type Page } from '@playwright/test'
import { DAYS } from '../../src/data/itinerary.ts'
import { STOP_LOCATIONS } from '../../src/data/stopLocations.ts'

const ROUTES = [
  ['short', 'A 島根精簡版'],
  ['full', 'B 完整環狀'],
] as const

const chapter = (page: Page) => page.locator('#route')
const canvas = (page: Page) => chapter(page).getByRole('region', { name: /路線地圖。方向鍵移動/ })
const stops = (page: Page) => chapter(page).locator('[data-stop]')
const days = (page: Page) => chapter(page).getByRole('radiogroup', { name: '地圖日期' }).getByRole('radio')

/** 頁面自己載入的地圖檔案；離線功能在背景下載的不計入 */
const mapFiles = (page: Page) =>
  page.evaluate(() =>
    performance
      .getEntriesByType('resource')
      .map(({ name }) => name)
      .filter((name) => /MapCanvas|maplibre|\.pmtiles/.test(name)),
  )

/** 各站點在畫面上的位置，等到地圖停止移動 */
async function positions(page: Page) {
  const read = () =>
    stops(page).evaluateAll((dots) =>
      dots.map((dot) => {
        const { x, y, width, height } = dot.getBoundingClientRect()
        return { name: dot.getAttribute('data-stop')!, x: x + width / 2, y: y + height / 2 }
      }),
    )
  let previous = ''
  await expect
    .poll(
      async () => {
        const now = JSON.stringify(await read())
        const still = now === previous && now !== '[]'
        previous = now
        return still
      },
      { intervals: [250] },
    )
    .toBe(true)
  return read()
}

const distance = (list: { x: number; y: number }[]) => Math.hypot(list[0].x - list[1].x, list[0].y - list[1].y)

for (const width of [320, 390, 1440])
  test(`FR-024 ${width}px：A、B 每一天的站點、順序與位置都正確`, async ({ page }) => {
    test.setTimeout(90_000)
    await page.setViewportSize({ width, height: 1000 })
    await page.goto('./#route')
    await expect(canvas(page)).toBeVisible()

    for (const [mode, label] of ROUTES) {
      await chapter(page).getByRole('radiogroup', { name: '地圖路線' }).getByRole('radio', { name: label }).check()
      const rows = chapter(page).locator(`details[open] tbody tr`)
      await expect(rows).toHaveCount(5)

      for (const [index, day] of DAYS[mode].entries()) {
        await days(page).nth(index).check()
        // 與同一章的文字路線一致
        const text = (await rows.nth(index).locator('td').first().textContent())!.split(' → ')
        await expect(chapter(page).getByRole('list', { name: '地圖站點' }).getByRole('listitem')).toHaveText(text)

        const names = [...new Set(day.stops)]
        await expect
          .poll(() => stops(page).evaluateAll((dots) => dots.map((dot) => dot.getAttribute('data-stop'))))
          .toEqual(names)
        const placed = await positions(page)
        const box = (await canvas(page).boundingBox())!
        for (const { name, x, y } of placed) {
          expect(x > box.x && x < box.x + box.width, `${day.date} ${name} 左右超出地圖`).toBe(true)
          expect(y > box.y && y < box.y + box.height, `${day.date} ${name} 上下超出地圖`).toBe(true)
        }

        // 畫面位置須與經緯度成固定比例（麥卡托投影）
        const project = (name: string) => {
          const { lng, lat } = STOP_LOCATIONS[name]
          return { x: (lng * Math.PI) / 180, y: -Math.asinh(Math.tan((lat * Math.PI) / 180)) }
        }
        const [a, b] = [project(names[0]), project(names[1])]
        const scale = distance(placed) / distance([a, b])
        for (const { name, x, y } of placed) {
          expect(Math.abs(x - placed[0].x - (project(name).x - a.x) * scale), name).toBeLessThan(2)
          expect(Math.abs(y - placed[0].y - (project(name).y - a.y) * scale), name).toBeLessThan(2)
        }
      }
    }
  })

test('FR-024 可用按鈕與鍵盤縮放、移動', async ({ page }) => {
  await page.goto('./#route')
  await expect(canvas(page)).toBeVisible()
  const start = await positions(page)

  await page.getByRole('button', { name: '放大地圖' }).focus()
  await page.keyboard.press('Enter')
  const zoomed = await positions(page)
  expect(distance(zoomed) / distance(start)).toBeCloseTo(2, 1)

  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: '縮小地圖' })).toBeFocused()
  await page.keyboard.press('Enter')
  expect(distance(await positions(page)) / distance(start)).toBeCloseTo(1, 1)

  await canvas(page).focus()
  await page.keyboard.press('+')
  const again = await positions(page)
  expect(distance(again) / distance(start)).toBeCloseTo(2, 1)
  await page.keyboard.press('ArrowRight')
  const moved = await positions(page)
  expect(moved[0].x).toBeLessThan(again[0].x - 50)
  expect(moved[0].y).toBeCloseTo(again[0].y, 0)
})

test('FR-024 日期與路線和頁首同步', async ({ page }) => {
  await page.goto('./#route')
  await days(page).nth(3).check()
  await expect(page.getByRole('radiogroup', { name: '選擇日期' }).getByRole('radio', { name: '5/20' })).toBeChecked()
  await chapter(page).getByRole('radio', { name: 'B 完整環狀' }).check()
  await expect(page.getByRole('combobox', { name: '切換路線' })).toHaveValue('full')
})

test('FR-025 前往其他章節時不載入地圖程式', async ({ page }) => {
  await page.goto('./')
  await expect(page.locator('#sources')).toBeAttached()
  await page.evaluate(() => (location.hash = 'help'))
  await expect(page.locator('#help')).toBeInViewport()
  await page.waitForTimeout(1000)
  expect(await mapFiles(page)).toEqual([])
  await expect(chapter(page).getByText('地圖載入中…')).toBeAttached()
})

for (const [name, visit] of [
  ['網址', (page: Page) => page.goto('./#route')],
  ['捲動', (page: Page) => page.goto('./').then(() => chapter(page).scrollIntoViewIfNeeded())],
  [
    '選單',
    (page: Page) =>
      page.goto('./').then(() => page.getByRole('navigation', { name: '全部章節' }).getByRole('link', { name: '路線地圖' }).click()),
  ],
  [
    '搜尋',
    async (page: Page) => {
      await page.goto('./')
      await page.getByRole('button', { name: '全站搜尋' }).click()
      await page.getByRole('searchbox', { name: '全站搜尋' }).fill('環狀路線地圖')
      await page.getByRole('list', { name: '搜尋結果' }).getByRole('button').first().click()
    },
  ],
] as const)
  test(`FR-025 由${name}前往路線地圖後才載入`, async ({ page }) => {
    await visit(page)
    await expect(canvas(page)).toBeVisible()
    await expect.poll(async () => (await mapFiles(page)).some((file) => file.endsWith('.pmtiles'))).toBe(true)
  })

/** 地圖無法顯示時，文字路線與導航仍可使用 */
async function expectTextRoute(page: Page) {
  await expect(chapter(page).getByRole('list', { name: '地圖站點' }).getByRole('listitem')).toHaveText([...DAYS.short[0].stops])
  await expect(chapter(page).getByRole('link', { name: '用外部地圖導航' })).toHaveAttribute('href', /google\.com\/maps\/dir/)
  await expect(chapter(page).locator('details[open]').getByRole('link', { name: /導航/ })).toHaveCount(5)
}

test('FR-027 裝置不支援地圖時說明原因，改用文字路線', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await page.goto('./#route')
  await expect(chapter(page).getByRole('status')).toContainText('這個裝置或瀏覽器無法顯示地圖')
  await expectTextRoute(page)
  expect(await mapFiles(page)).toEqual([])
})

test.describe('尚未下載地圖', () => {
  // 不啟用離線功能，等同背景下載還沒完成
  test.use({ serviceWorkers: 'block' })

  for (const [part, pattern] of [
    ['地圖程式', '**/assets/MapCanvas-*.js'],
    ['地圖資料', '**/map/route.pmtiles'],
  ] as const)
    test(`FR-027 尚未下載${part}就離線時提示，連線後可重新載入`, async ({ page, context }) => {
        await context.route(pattern, (route) => route.abort('internetdisconnected'))
      await page.goto('./')
      await page.evaluate(() => Object.defineProperty(navigator, 'onLine', { value: false, configurable: true }))
      await chapter(page).scrollIntoViewIfNeeded()
      await expect(chapter(page).getByRole('status')).toContainText('地圖尚未下載，請連線後再開啟')
      await expectTextRoute(page)

      await context.unroute(pattern)
      await page.evaluate(() => Reflect.deleteProperty(navigator, 'onLine'))
      await page.getByRole('button', { name: '重新載入地圖' }).click()
      await chapter(page).scrollIntoViewIfNeeded()
      await expect(canvas(page)).toBeVisible()
      await expect(stops(page)).toHaveCount(3)
    })
})

test('FR-028 地圖上顯示資料來源與授權', async ({ page }) => {
  await page.goto('./#route')
  await expect(canvas(page)).toBeVisible()
  const source = chapter(page).getByText('地圖資料：')
  await expect(source).toBeVisible()
  await expect(source).toContainText('ODbL')
  await expect(source.getByRole('link', { name: '© OpenStreetMap contributors' })).toHaveAttribute(
    'href',
    'https://www.openstreetmap.org/copyright',
  )
  await expect(source.getByRole('link', { name: 'Protomaps' })).toHaveAttribute('href', 'https://protomaps.com')
})
