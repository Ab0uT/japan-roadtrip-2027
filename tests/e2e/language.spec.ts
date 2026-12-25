import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Page } from '@playwright/test'

const legacy = readFileSync(join(import.meta.dirname, '../fixtures/legacy-v5.2.html'), 'utf8')
const QUERIES = ['廁所', 'トイレ', 'TOIRE', 'ｔｏｉｒｅ', '事故', '請', 'です', ' onegai ', '救急車', 'レギュラー', 'ﾚｷﾞｭﾗｰ', '加油', 'zzz', '']

const chapter = (page: Page) => page.locator('#language')
const search = (page: Page) => chapter(page).getByRole('searchbox', { name: '搜尋日語' })
const phrases = (page: Page) => chapter(page).getByRole('button')

test('FR-014 搜尋結果和舊版相同，清空後恢復', async ({ page, context }) => {
  // 實際操作舊版，取得每個搜尋詞的結果
  const old = await context.newPage()
  await old.route('**/*', (route) => route.fulfill({ contentType: 'text/html; charset=utf-8', body: legacy }))
  await old.goto('http://legacy.test/')
  await page.goto('./')
  await expect(phrases(page)).toHaveCount(14)

  for (const query of QUERIES) {
    await old.locator('#search').fill(query)
    const expected = await old.locator('.phrase:not([hidden]) [lang=ja]').allTextContents()
    await search(page).fill(query)
    await expect(phrases(page), query).toHaveCount(expected.length)
    expect(await phrases(page).locator('[lang=ja]').allTextContents(), query).toEqual(expected)
    const status = chapter(page).getByRole('status')
    if (!query) await expect(status).toBeEmpty()
    else await expect(status).toContainText(expected.length ? `找到 ${expected.length} 句` : '沒有符合的句子')
  }
  await expect(phrases(page)).toHaveCount(14)
})

test('FR-014 點選每一句都能全螢幕展示，關閉後回到原句', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./')
  for (let index = 0; index < 14; index++) {
    const phrase = phrases(page).nth(index)
    const zh = await phrase.locator('small').first().innerText()
    const ja = await phrase.locator('[lang=ja]').innerText()
    await phrase.press('Enter')
    const dialog = page.getByRole('dialog', { name: zh, exact: true })
    await expect(dialog.locator('[lang=ja]')).toHaveText(ja)
    await expect(dialog.getByRole('button', { name: '日語朗讀' })).toBeVisible()
    await expect(dialog.getByRole('button', { name: '英文朗讀' })).toHaveCount(0)
    await page.keyboard.press('Escape')
    await expect(page.locator('#language dialog')).toHaveCount(0)
    await expect(phrase).toBeFocused()
  }
})
