import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Page } from '@playwright/test'

const { prep: legacy } = JSON.parse(readFileSync(join(import.meta.dirname, '../fixtures/legacy-expected.json'), 'utf8')) as {
  prep: { items: { id: string; title: string; options: string[] }[]; mixedStatuses: Record<string, string> }
}

const chapter = (page: Page) => page.locator('#prep')
const status = (page: Page, title: string) => chapter(page).getByRole('combobox', { name: `${title}狀態`, exact: true })
const filter = (page: Page, name: string) => chapter(page).getByRole('combobox', { name, exact: true })
const progress = (page: Page) => chapter(page).getByRole('progressbar', { name: '適用必要事項' })
const items = (page: Page) => chapter(page).getByRole('listitem')
const stored = (page: Page, id: number) => page.evaluate((key) => localStorage.getItem(key), `sanin27-prep-${id}`)

const PASSPORT = '有效護照及入境資格'
const LICENSE = '台灣有效駕照正本、認可日文譯本及護照'

test('FR-011 變更狀態會更新進度，重新開啟後保留', async ({ page }) => {
  await page.goto('./')
  await expect(items(page)).toHaveCount(36)
  await expect(progress(page)).toHaveAttribute('aria-valuetext', '已處理 0 / 19')
  await status(page, PASSPORT).selectOption('已具備')
  await status(page, LICENSE).selectOption('不適用')
  await filter(page, '旅行模式').selectOption('group')
  await expect(items(page)).toHaveCount(37)
  await page.reload()
  await expect(filter(page, '旅行模式')).toHaveValue('group')
  await expect(status(page, PASSPORT)).toHaveValue('已具備')
  await expect(progress(page)).toHaveAttribute('aria-valuetext', '已處理 2 / 19（含 1 項確認不適用）')
})

test('FR-011 篩選只顯示符合的項目與階段', async ({ page }) => {
  await page.goto('./')
  await filter(page, '必要性').selectOption('legal')
  await expect(items(page)).toHaveCount(1)
  await expect(chapter(page).getByRole('heading', { level: 3 })).toHaveText(['2–3 個月前'])
  await filter(page, '狀態').selectOption('done')
  await expect(items(page)).toHaveCount(0)
  await expect(chapter(page).getByText('沒有符合篩選的事項')).toBeVisible()
  await filter(page, '必要性').selectOption('all')
  await filter(page, '狀態').selectOption('all')
  await filter(page, '旅遊經驗').selectOption('drive')
  await expect(chapter(page).getByText('經驗模式：預設精簡非必要教學')).toBeVisible()
  await expect(items(page)).toHaveCount(19)
  await filter(page, '適用身分').selectOption('driver')
  await expect(progress(page)).toHaveAttribute('aria-valuetext', '已處理 0 / 12')
})

test('FR-011 沿用舊版儲存的狀態，匯出內容與舊版相同', async ({ page }) => {
  await page.addInitScript((statuses) => {
    for (const [id, value] of Object.entries(statuses)) localStorage.setItem(`sanin27-prep-${id}`, value)
  }, legacy.mixedStatuses)
  await page.goto('./')
  // 篩選不影響匯出內容
  await filter(page, '必要性').selectOption('legal')
  const waiting = page.waitForEvent('download')
  await chapter(page).getByRole('button', { name: '匯出清單' }).click()
  const download = await waiting
  expect(download.suggestedFilename()).toBe('sanin-preparation.txt')
  expect(readFileSync(await download.path(), 'utf8')).toBe(
    ['2027 山陰山陽準備清單', ...legacy.items.map(({ id, title }) => `${title}：${legacy.mixedStatuses[id]}`)].join('\n'),
  )
})

test('FR-011 重設前先確認，取消時資料不變', async ({ page }) => {
  await page.goto('./')
  await status(page, PASSPORT).selectOption('已完成')
  const reset = chapter(page).getByRole('button', { name: '重設進度' })
  page.once('dialog', (dialog) => dialog.dismiss())
  await reset.click()
  await expect(status(page, PASSPORT)).toHaveValue('已完成')
  expect(await stored(page, 0)).toBe('已完成')

  page.once('dialog', (dialog) => {
    expect(dialog.message()).toBe('清除本機準備進度？')
    return dialog.accept()
  })
  await reset.click()
  await expect(status(page, PASSPORT)).toHaveValue('尚未準備')
  expect(await stored(page, 0)).toBe('尚未準備')
  await expect(progress(page)).toHaveAttribute('aria-valuetext', '已處理 0 / 19')
})

test('FR-011 已存的狀態不在選項內時使用預設；無法儲存時提示匯出', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('sanin27-prep-0', '自行略過')
    Storage.prototype.setItem = () => {
      throw new Error('blocked')
    }
  })
  await page.goto('./')
  await expect(status(page, PASSPORT)).toHaveValue('尚未準備')
  await status(page, PASSPORT).selectOption('已完成')
  await expect(status(page, PASSPORT)).toHaveValue('已完成')
  await expect(chapter(page).getByRole('alert')).toContainText('請匯出清單')
})

test('content:prep FR-023 狀態選單的報讀名稱與選項正確，「外交部」不重複', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('sanin27-tripMode', 'group'))
  await page.goto('./')
  const actual = await items(page)
    .locator('select')
    .evaluateAll((nodes) =>
      (nodes as HTMLSelectElement[]).map((node) => [node.getAttribute('aria-label'), [...node.options].map(({ value }) => value)]),
    )
  expect(actual).toEqual(legacy.items.map(({ title, options }) => [`${title}狀態`, options]))
  await expect(status(page, '外交部出國登錄、旅外安全指南')).toHaveCount(1)
})
