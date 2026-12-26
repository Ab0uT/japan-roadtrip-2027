import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'

const legacy = readFileSync(join(import.meta.dirname, '../fixtures/legacy-v5.2.html'), 'utf8')

/** 規格指定的文字差異：不再支援下載單一 HTML 檔，改為加入主畫面後離線使用；App 章新增日語語音的準備步驟 */
const CHANGES: Record<string, [before: string, after: string][]> = {
  apps: [
    ['直接下載的 HTML 檔可離線閱讀，但部分手機預覽器可能限制互動或儲存。', '請先連線開啟一次，完成後即可離線使用。'],
    [
      '離線地圖不一定含即時交通或全功能。',
      '離線地圖不一定含即時交通或全功能。' +
        '本站的「日語朗讀」使用手機系統的語音，與翻譯 App 的語言包無關。出發前請先準備日語語音並試聽：' +
        'Android：「設定」→「無障礙設定」→「文字轉語音輸出」→「安裝語音資料」，選擇日文。' +
        'iPhone：「設定」→「輔助使用」→「語音內容」，開啟「朗讀所選範圍」後點「聲音」，選擇日文並下載。下載的聲音不一定會提供給網頁使用，以試聽結果為準。' +
        '試聽：開啟飛航模式，到「實用日語」任選一句按「日語朗讀」。沒有聲音時，請直接展示文字卡。' +
        '設定名稱依機型及系統版本不同。',
    ],
  ],
  sources: [
    [
      '本網站為自包含 HTML，主要文字、地圖示意、清單及試算不需伺服器。下載後請使用能執行 JavaScript 的瀏覽器開啟。',
      '連線開啟本網站並加入主畫面後，全部章節、清單及試算都可離線使用。',
    ],
    ['瀏覽器可能限制本機 HTML 儲存或朗讀', '瀏覽器可能清除本機儲存或限制朗讀'],
  ],
}

/** 由程式產生或改變的部分不列入比對，另有專屬測試；其餘文字仍逐字比對 */
const INTERACTIVE: Record<string, string> = {
  // 站內地圖是新增的內容
  route: '[data-search="off"]',
  budget: '.calc, [role=group]',
  prep: 'option, button, [aria-live], [role=status], #prepHint',
  help: 'option, button, [aria-live], [role=status]',
  food: 'option, button, [aria-live], [role=status], [role=group]',
}

/** 已搬移的章節，逐字與舊版比對 */
const MIGRATED = ['overview', 'days', 'route', 'shrines', 'shopping-area', 'budget', 'prep', 'insurance', 'road', 'fuel', 'machines', 'apps', 'esim', 'help', 'language', 'chairing', 'gourmet', 'food', 'culture', 'faq', 'emergency', 'sources']

for (const id of MIGRATED)
  test(`content:${id} 文字、表格與連結和舊版相同`, async ({ page }) => {
    let expected = legacy
    for (const [before, after] of CHANGES[id] ?? []) {
      expect(expected.split(before)).toHaveLength(2)
      expected = expected.replace(before, after)
    }
    await page.goto('./')
    const [before, after] = await page.evaluate(
      ([html, chapter, interactive]) => {
        const read = (root: Document) => {
          const section = root.getElementById(chapter)!.cloneNode(true) as HTMLElement
          if (interactive) section.querySelectorAll(interactive).forEach((el) => el.remove())
          const text = (el: Element) => el.textContent.replace(/\s+/g, '')
          return {
            text: text(section),
            headings: [...section.querySelectorAll('h2, h3, summary')].map(text),
            tables: [...section.querySelectorAll('table')].map((table) =>
              [...table.rows].map((row) => [...row.cells].map(text)),
            ),
            // 網址中的空白可寫成 + 或 %20，意義相同
            // 導航網址的參數順序不影響結果
            links: [...section.querySelectorAll('a')].map((a) => {
              const [page, query = ''] = a.getAttribute('href')!.replaceAll('+', '%20').split('?')
              return [text(a), page, page.includes('/maps/dir/') ? query.split('&').toSorted() : query]
            }),
          }
        }
        return [read(new DOMParser().parseFromString(html, 'text/html')), read(document)]
      },
      [expected, id, INTERACTIVE[id] ?? ''],
    )
    expect(before.text.length).toBeGreaterThan(100)
    expect(after).toEqual(before)
  })

test('content:header 舊版頁首的文字都保留', async ({ page }) => {
  await page.goto('./')
  const missing = await page.evaluate((html) => {
    const header = new DOMParser().parseFromString(html, 'text/html').querySelector('header')!
    const squash = (value: string) => value.replace(/\s+/g, '')
    const now = squash(document.querySelector('main')!.textContent)
    return [...header.querySelectorAll('.eyebrow, h1, p, span')].map((el) => squash(el.textContent)).filter((text) => !now.includes(text))
  }, legacy)
  expect(missing).toEqual([])
})

for (const [width, large] of [
  [320, '0'],
  [320, '1'],
  [390, '0'],
  [768, '0'],
  [1024, '1'],
  [1440, '0'],
] as const)
  test(`content:layout ${width}px${large === '1' ? '、大字' : ''}：表格不需左右捲動，連結容易點選`, async ({ page }) => {
    await page.addInitScript((value) => localStorage.setItem('sanin27-large', value), large)
    await page.setViewportSize({ width, height: 900 })
    await page.goto('./')
    const problems = await page.evaluate(() => {
      const found: string[] = []
      document.querySelectorAll('details').forEach((details) => (details.open = true))
      for (const table of document.querySelectorAll('main table')) {
        const box = table.parentElement!
        if (box.scrollWidth > box.clientWidth) found.push(`需要左右捲動：${table.getAttribute('aria-label')}`)
      }
      for (const link of document.querySelectorAll('main table a')) {
        const { height } = link.getBoundingClientRect()
        if (height < 40) found.push(`連結高度 ${height}：${link.textContent}`)
      }
      return found
    })
    expect(problems).toEqual([])
  })

test('content:apps 手機平台篩選只留下該平台的下載連結', async ({ page }) => {
  await page.goto('./')
  const platform = page.getByRole('combobox', { name: '平台' })
  const links = (name: string) => page.locator('#apps').getByRole('link', { name, exact: true })
  for (const [value, android, ios] of [
    ['all', 4, 4],
    ['android', 4, 0],
    ['ios', 0, 4],
    ['all', 4, 4],
  ] as const) {
    await platform.selectOption(value)
    await expect(links('Android 下載')).toHaveCount(android)
    await expect(links('iOS 下載')).toHaveCount(ios)
  }
})

test('content:sources FR-023 章節數標示為 22', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./')
  await expect(page.getByRole('combobox', { name: '前往章節' }).locator('option').first()).toHaveText('所有章節（22 個）')
  await page.getByRole('button', { name: '章節' }).click()
  await expect(page.getByRole('dialog', { name: '全部章節' }).getByText('全部章節（22 個）')).toBeVisible()
})
