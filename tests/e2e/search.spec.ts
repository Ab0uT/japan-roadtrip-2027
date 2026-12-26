import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Page } from '@playwright/test'

const { search: legacy } = JSON.parse(readFileSync(join(import.meta.dirname, '../fixtures/legacy-expected.json'), 'utf8')) as {
  search: { query: string; count: number; results: { title: string; text: string | null }[] }[]
}

const dialog = (page: Page) => page.getByRole('dialog', { name: '全站搜尋' })
const box = (page: Page) => dialog(page).getByRole('searchbox', { name: '全站搜尋' })
const results = (page: Page) => dialog(page).getByRole('list', { name: '搜尋結果' }).getByRole('button')

async function search(page: Page, query: string) {
  if (!(await dialog(page).isVisible())) await page.getByRole('button', { name: '全站搜尋' }).click()
  await box(page).fill(query)
}

/** 規格指定的新增內容：App 章的日語語音步驟，只多出這一筆 */
const ADDED: Record<string, { index: number; title: string; text: string }> = {
  安卓: { index: 4, title: 'App 與手機準備', text: 'Android：「設定」→「無障礙設定」→「文字轉語音輸出」→「安裝語音資料」，選擇日文。' },
}

test('FR-004 各搜尋詞的筆數與結果和舊版相同', async ({ page }) => {
  await page.goto('./')
  const squash = (text: string) => text.replace(/\s+/g, '')
  for (const { query, count: oldCount, results: oldResults } of legacy) {
    const added = ADDED[query]
    const count = oldCount + (added ? 1 : 0)
    const expected = added ? oldResults.toSpliced(added.index, 0, added) : oldResults
    await search(page, query)
    if (!query.trim()) {
      await expect(results(page)).toHaveCount(0)
      await expect(dialog(page).getByRole('status')).toBeEmpty()
      continue
    }
    const message = count === 0 ? '找不到相符內容，試試其他關鍵字。' : `找到 ${count} 筆${count > 30 ? '，顯示前 30 筆' : ''}`
    await expect.soft(dialog(page).getByRole('status'), query).toHaveText(message)
    const actual = await results(page).evaluateAll((nodes) =>
      nodes.map((node) => [node.querySelector('strong')!.textContent, node.querySelector('small')?.textContent ?? '']),
    )
    expect.soft(actual.map(([title]) => title), query).toEqual(expected.map(({ title }) => title))
    // 預覽都只取前 125 字，但兩版的空白數不同，因此比對共同的長度；全文由章節比對負責
    for (const [index, [, text]] of actual.entries()) {
      // 規格指定的文字差異：不再提供單一 HTML 檔
      const old = squash(expected[index]?.text ?? '').replace(/直接下載的HTML檔.*/, '請先連線開啟一次')
      const now = squash(text)
      const length = Math.min(now.length, old.length)
      expect.soft(length > 0, `${query} 第 ${index + 1} 筆`).toBe(old.length > 0)
      expect.soft(now.slice(0, length), `${query} 第 ${index + 1} 筆`).toBe(old.slice(0, length))
    }
  }
})

const found = (page: Page) => page.locator('[data-found]')

test('FR-004 找得到日語語音的準備步驟', async ({ page }) => {
  await page.goto('./')
  for (const [query, text] of [
    ['iPhone 朗讀', '「語音內容」'],
    ['Android 語音資料', '「文字轉語音輸出」'],
  ]) {
    await search(page, query)
    await expect(results(page)).toHaveCount(1)
    await results(page).click()
    await expect(found(page)).toContainText(text)
    await expect(found(page)).toBeInViewport()
  }
})

test('FR-005 五個搜尋詞的每一筆結果都能到達並標示', async ({ page }) => {
  test.setTimeout(120_000)
  await page.goto('./')
  for (const { query } of legacy.slice(0, 5)) {
    await search(page, query)
    const total = await results(page).count()
    expect(total).toBeGreaterThan(0)
    for (let index = 0; index < total; index++) {
      await search(page, query)
      await results(page).nth(index).click()
      await expect(dialog(page)).toBeHidden()
      await expect(found(page), `${query} 第 ${index + 1} 筆`).toHaveCount(1)
      await expect(found(page)).toBeInViewport()
    }
  }
})

test('FR-005 收合的內容會展開，網址改為該處，標示稍後消失', async ({ page }) => {
  await page.goto('./')
  await search(page, '輝雲莊')
  await results(page).first().click()
  await expect(found(page)).toContainText('輝雲莊')
  await expect(found(page)).toBeInViewport()
  await expect(found(page)).toBeFocused()
  expect(new URL(page.url()).hash).toBe('#budget')
  await expect(found(page)).toHaveCount(0, { timeout: 6000 })
})

test('FR-005 被篩選的內容會解除篩選', async ({ page }) => {
  await page.goto('./')
  await page.locator('#prep').getByRole('combobox', { name: '必要性' }).selectOption('legal')
  await search(page, '輕量折疊露營椅')
  await results(page).first().click()
  await expect(found(page)).toContainText('輕量折疊露營椅')
  await expect(found(page)).toBeInViewport()
  await expect(page.locator('#prep').getByRole('combobox', { name: '必要性' })).toHaveValue('all')

  // 單人模式隱藏的項目：改為多人檢視，已存的模式不變
  await search(page, '至少兩名合格駕駛')
  await results(page).first().click()
  await expect(found(page)).toContainText('至少兩名合格駕駛')
  await expect(found(page)).toBeInViewport()
  expect(await page.evaluate(() => localStorage.getItem('sanin27-tripMode'))).toBeNull()

  await page.locator('#language').getByRole('searchbox', { name: '搜尋日語' }).fill('沒有這句')
  await search(page, 'ガソリンスタンドはどこ')
  await results(page).first().click()
  await expect(found(page)).toBeInViewport()
  await expect(page.locator('#language').getByRole('searchbox', { name: '搜尋日語' })).toHaveValue('')

  await page.locator('#apps').getByRole('combobox', { name: '平台' }).selectOption('ios')
  await search(page, '手機準備')
  await results(page).first().click()
  await expect(page.locator('#apps').getByRole('combobox', { name: '平台' })).toHaveValue('all')
})

test('FR-005 求助情境會切換到該張求助卡', async ({ page }) => {
  await page.goto('./')
  await search(page, 'Someone is unconscious')
  await results(page).first().click()
  await expect(page.locator('#help').getByRole('combobox', { name: '情境' })).toHaveValue('5')
  await expect(found(page)).toContainText('意識がない人がいます')
  await expect(found(page)).toBeInViewport()
})

test('FR-004 可只用鍵盤搜尋與前往，Esc 關閉後焦點回到按鈕', async ({ page }) => {
  await page.goto('./')
  const open = page.getByRole('button', { name: '全站搜尋' })
  await open.focus()
  await page.keyboard.press('Enter')
  await expect(box(page)).toBeFocused()
  await page.keyboard.type('牛肉')
  await expect(results(page)).toHaveCount(2)
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await expect(results(page).first()).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(found(page)).toBeFocused()

  await open.focus()
  await page.keyboard.press('Enter')
  await expect(box(page)).toHaveValue('')
  await page.keyboard.press('Escape')
  await expect(dialog(page)).toBeHidden()
  await expect(open).toBeFocused()
})

for (const width of [320, 390, 1024])
  test(`FR-004 頁首按鈕在 ${width}px 大字模式都完整顯示`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('sanin27-large', '1'))
    await page.setViewportSize({ width, height: 800 })
    await page.goto('./')
    for (const button of [
      page.getByRole('button', { name: '全站搜尋' }),
      page.getByRole('button', { name: '大字模式' }),
      page.getByRole('button', { name: /色彩模式/ }),
      page.getByRole('link', { name: '緊急求助' }).first(),
    ]) {
      const box = (await button.boundingBox())!
      expect(box.width).toBeGreaterThanOrEqual(44)
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(width)
    }
  })
