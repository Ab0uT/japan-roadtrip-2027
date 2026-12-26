import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { missingGlyphs, TITLE_FONT, titleCharacters } from '../../tools/titleText.ts'

const FONTS = join(import.meta.dirname, '../../src/views/shares/theme/fonts')
const included = readFileSync(join(FONTS, 'title.txt'), 'utf8').trim()

test('title-font 字表與目前的標題一致，每個字都有字形', async ({ page }) => {
  await page.goto('./')
  await expect(page.locator('main section[id]')).toHaveCount(22)
  // 不一致時依 tools/title-font.ts 開頭的說明重新產生
  expect(await titleCharacters(page)).toBe(included)
  expect(await missingGlyphs(page, included)).toEqual([])
})

test('title-font 只包含標題用到的字，檔案不超過 150 KB', async ({ page }) => {
  await page.goto('./')
  await expect(page.locator('main section[id]')).toHaveCount(22)
  const others = await page.evaluate(
    (list) => [...new Set(document.querySelector('main')!.textContent.replace(/\s/g, ''))].filter((char) => !list.includes(char)).join(''),
    included,
  )
  expect(others.length).toBeGreaterThan(300)
  expect(await missingGlyphs(page, others)).toEqual([...others])
  const files = readdirSync(FONTS).filter((file) => file.endsWith('.woff2'))
  expect(files.reduce((sum, file) => sum + statSync(join(FONTS, file)).size, 0)).toBeLessThan(150 * 1024)
})

test('title-font 套用在標題，內文維持裝置字型', async ({ page }) => {
  await page.goto('./')
  const family = (selector: string) => page.locator(selector).first().evaluate((el) => getComputedStyle(el).fontFamily)
  for (const selector of ['h1', 'main h2', 'main h3', 'ol[aria-label="地圖站點"] li']) expect(await family(selector)).toContain(TITLE_FONT)
  for (const selector of ['body', 'main p', 'main td']) expect(await family(selector)).not.toContain(TITLE_FONT)
})
