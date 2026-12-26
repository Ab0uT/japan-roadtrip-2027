import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Page } from '@playwright/test'

/** 新舊版放在同一個網址下，共用本機資料，模擬使用者更新後的情況。 */
const LEGACY = './legacy-v5.2.html'
const html = readFileSync(join(import.meta.dirname, '../fixtures/legacy-v5.2.html'), 'utf8')

async function openLegacy(page: Page) {
  await page.route('**/legacy-v5.2.html', (route) => route.fulfill({ contentType: 'text/html', body: html }))
  await page.goto(LEGACY)
  await expect(page.locator('#breakdown tr').first()).toBeAttached()
}

const stored = (page: Page) =>
  page.evaluate(() => Object.fromEntries(Object.entries(localStorage).filter(([key]) => key.startsWith('sanin27-'))))

/** 章節內的欄位，以章節與標籤辨識；新舊版的標籤文字相同 */
const fields = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLInputElement | HTMLSelectElement>('section[id] input:not([type=radio]), section[id] select')].map((el) => {
      const label = [...(el.labels ?? [])].map((item) => {
        const copy = item.cloneNode(true) as HTMLElement
        copy.querySelectorAll('select').forEach((select) => select.remove())
        return copy.textContent
      })
      const name = (el.getAttribute('aria-label') ?? label.join('')).replace(/\s+/g, '').replace('外外交部', '外交部')
      const value = el.type === 'checkbox' ? String((el as HTMLInputElement).checked) : el.value
      return [`${el.closest('section[id]')!.id}：${name}`, value]
    }),
  )

/** 篩選與搜尋不會儲存，不列入比對 */
const TEMPORARY = /旅遊經驗|適用身分|必要性|prep：狀態|平台|情境|語言|搜尋/
/** 舊版這三項的報讀文字與畫面標題不同；新版一律使用畫面標題 */
const TITLES: Record<string, string> = {
  'prep：確認同行人數、預算及機票狀態': 'prep：確認旅遊人數、預算及機票狀態',
  'prep：露營椅準備狀態': 'prep：輕量折疊露營椅（發呆／チェアリング）狀態',
  'prep：確認全團有可靠語音求助方式狀態': 'prep：確認本人／全團有可靠語音求助方式狀態',
}
const saved = async (page: Page) =>
  (await fields(page)).filter(([name]) => !TEMPORARY.test(name)).map(([name, value]) => [TITLES[name] ?? name, value])

const openAll = (page: Page) =>
  page.evaluate(() => document.querySelectorAll('details').forEach((details) => (details.open = true)))

test.describe('新舊版比對', () => {
  test.use({ serviceWorkers: 'block' })

  test('FR-001 22 章、167 處外部連結與 9 處電話都保留', async ({ page }) => {
    const read = () =>
      page.evaluate(() => {
        const links = (selector: string) =>
          [...document.querySelectorAll<HTMLAnchorElement>(selector)].map((link) => {
            const url = new URL(link.href)
            url.searchParams.sort()
            return url.href
          })
        return {
          chapters: [...document.querySelectorAll('main section[id]')].map(({ id }) => id),
          external: links('a[href^="http"]').toSorted(),
          phones: links('a[href^="tel:"]').toSorted(),
        }
      })
    await openLegacy(page)
    const legacy = await read()
    expect(legacy.chapters).toHaveLength(22)
    expect(legacy.external).toHaveLength(167)
    expect(legacy.phones).toHaveLength(9)

    await page.goto('./')
    await expect(page.locator('main section[id]')).toHaveCount(22)
    const now = await read()
    expect(now.chapters).toEqual(legacy.chapters)
    expect(now.phones).toEqual(legacy.phones)

    // 逐一抵銷，重複出現的連結次數也要相同；剩下的是新版增加的
    const added = [...now.external]
    const missing = legacy.external.filter((url) => {
      const index = added.indexOf(url)
      if (index >= 0) added.splice(index, 1)
      return index < 0
    })
    expect(missing).toEqual([])
    // 頁首與地圖的當日導航，以及地圖資料的兩個來源
    expect(added.filter((url) => url.startsWith('https://www.google.com/maps/dir/'))).toHaveLength(2)
    expect(added.filter((url) => !url.startsWith('https://www.google.com/maps/dir/'))).toEqual([
      'https://protomaps.com/',
      'https://www.openstreetmap.org/copyright',
    ])
  })

  test('FR-019 舊版填入的每一類資料，更新後全部保留且顯示相同', async ({ page }) => {
    await openLegacy(page)
    // 每個欄位都改成與預設不同的內容
    await page.evaluate(() => {
      const change = (el: HTMLInputElement | HTMLSelectElement, value: string) => {
        el.value = value
        for (const type of ['input', 'change']) el.dispatchEvent(new Event(type, { bubbles: true }))
      }
      const get = (id: string) => document.getElementById(id) as HTMLInputElement
      change(get('routeMode'), 'full')
      change(get('tripMode'), [...(document.getElementById('tripMode') as HTMLSelectElement).options].at(-1)!.value)
      change(get('people'), '3')
      document.querySelectorAll<HTMLInputElement>('#budget input[type=number]').forEach((el, i) => change(el, i ? String(1200 + i * 100) : '2'))
      document.querySelectorAll<HTMLSelectElement>('select.status').forEach((el, i) => change(el, el.options[1 + (i % (el.options.length - 1))].value))
      document.querySelectorAll<HTMLInputElement>('#food input[type=checkbox]').forEach((el, i) => i % 2 || el.click())
      document.querySelectorAll<HTMLInputElement>('[data-local]').forEach((el, i) => change(el, i < 3 ? `000-0000-000${i}` : '測試地址 1-2-3'))
      document.getElementById('theme')!.click()
      document.getElementById('textSize')!.click()
    })
    const before = { fields: await saved(page), stored: await stored(page) }

    const count = (prefix: string) => Object.keys(before.stored).filter((key) => key.startsWith(`sanin27-${prefix}`)).length
    expect(Object.keys(before.stored)).toEqual(
      expect.arrayContaining(['theme', 'large', 'routeMode', 'tripMode'].map((key) => `sanin27-${key}`)),
    )
    expect([count('v5-budget-'), count('prep-'), count('diet-'), count('local-')]).toEqual([13, 37, 8, 4])

    await page.goto('./')
    await expect(page.locator('main section[id]')).toHaveCount(22)
    expect(await stored(page)).toEqual(before.stored)
    const now = await saved(page)
    // 避免原因舊版不儲存，更新後為預設值
    expect(now).toEqual(before.fields)
    expect(now.length).toBeGreaterThan(70)
    await expect(page.locator('html')).toHaveAttribute('data-theme', before.stored['sanin27-theme'])
    await expect(page.locator('html')).toHaveAttribute('data-large')
  })
})

test('FR-020 填寫資料時沒有對外請求，內容也不出現在任何請求中', async ({ page, context }) => {
  const SECRET = '999888777'
  const requests: { url: string; method: string; body: string }[] = []
  // 包含離線功能在背景發出的請求
  context.on('request', (request) =>
    requests.push({ url: request.url(), method: request.method(), body: request.postData() ?? '' }),
  )
  await page.goto('./#route')
  await expect(page.locator('#route [data-stop]')).not.toHaveCount(0)
  await expect(page.locator('#route').getByText('地圖已可離線使用')).toBeVisible({ timeout: 15_000 })

  await openAll(page)
  for (const field of await page.locator('section[id] input[type=tel], section[id] input[type=text], section[id] input[type=number]').all())
    await field.fill(SECRET)
  await page.getByRole('searchbox', { name: '搜尋日語' }).fill(SECRET)
  for (const field of await page.locator('#food input[type=checkbox]').all()) await field.check()
  for (const field of await page.locator('#prep select').all()) if (await field.isVisible()) await field.selectOption({ index: 1 })
  await page.getByRole('button', { name: '全站搜尋' }).click()
  await page.getByRole('searchbox', { name: '全站搜尋' }).fill(SECRET)
  await page.keyboard.press('Escape')
  expect(Object.values(await stored(page)).filter((value) => value === SECRET).length).toBeGreaterThanOrEqual(16)
  await page.reload()
  await expect(page.getByLabel('租車救援電話')).toHaveValue(SECRET)

  const { origin } = new URL(page.url())
  expect(requests.length).toBeGreaterThan(5)
  expect(requests.filter(({ url }) => /^https?:/.test(url) && new URL(url).origin !== origin)).toEqual([])
  expect(requests.filter(({ method }) => method !== 'GET')).toEqual([])
  expect(requests.filter(({ url, body }) => (url + body).includes(SECRET))).toEqual([])
})

test('FR-023 舊版的三個錯誤都已修正', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByRole('combobox', { name: '前往章節' }).locator('option').first()).toHaveText('所有章節（22 個）')
  await expect(page.locator('main')).not.toContainText('18 個')

  await page.getByRole('combobox', { name: '切換路線' }).selectOption('full')
  await openAll(page)
  await page.getByLabel('個人購物／人').fill('1')
  await page.getByRole('button', { name: '恢復估算值' }).click()
  await expect(page.getByLabel('個人購物／人')).toHaveValue('11000')

  await expect(page.locator('select[aria-label^="外交部出國登錄"]')).toHaveCount(1)
  await expect(page.locator('[aria-label*="外外交部"]')).toHaveCount(0)
})
