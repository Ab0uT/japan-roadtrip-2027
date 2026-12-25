import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Page } from '@playwright/test'

type Lines = { text: string }[]
interface Case {
  selected: string[]
  cards: Record<'preference' | 'allergy', Record<'both' | 'ja' | 'en', Lines>>
}
const { diet } = JSON.parse(readFileSync(join(import.meta.dirname, '../fixtures/legacy-expected.json'), 'utf8')) as {
  diet: { ingredients: string[]; none: Case; several: Case; all: Case }
}

const chapter = (page: Page) => page.locator('#food')
const card = (page: Page) => chapter(page).locator('[aria-live=polite]')
const text = (lines: Lines) => lines.map((line) => line.text).join('')
const boxes = (page: Page) => chapter(page).getByRole('group', { name: '要避免的食材' }).getByRole('checkbox')
const box = (page: Page, name: string) => chapter(page).getByRole('checkbox', { name, exact: true })

test('content:food 勾選食材、原因與語言後，畫面文字與舊版相同', async ({ page }) => {
  await page.goto('./')
  await expect(boxes(page)).toHaveCount(15)
  const reason = chapter(page).getByRole('combobox', { name: '避免原因' })
  const language = chapter(page).getByRole('combobox', { name: '顯示語言' })
  await expect(reason.locator('option')).toHaveText(['個人偏好／文化因素', '過敏（須確認交叉接觸）'])
  await expect(language.locator('option')).toHaveText(['日文＋英文', '日文', '英文'])

  // 未選擇食材時提示先選擇
  await expect(card(page)).toHaveText(text(diet.none.cards.preference.both))
  await expect(card(page)).toContainText('尚未選擇食材')

  for (const { selected, cards } of [diet.several, diet.all]) {
    for (const name of selected) await box(page, name).check()
    for (const why of ['preference', 'allergy'] as const)
      for (const lang of ['both', 'ja', 'en'] as const) {
        await reason.selectOption(why)
        await language.selectOption(lang)
        await expect(card(page)).toHaveText(text(cards[why][lang]))
      }
  }
})

test('content:food 勾選的食材會保留，並沿用舊版資料', async ({ page }) => {
  await page.goto('./')
  // 舊版格式：牛肉已勾選、魚類曾勾選後取消
  await page.evaluate(() => {
    localStorage.setItem('sanin27-diet-0', '1')
    localStorage.setItem('sanin27-diet-5', '0')
  })
  await page.reload()
  await expect(box(page, '牛肉')).toBeChecked()
  await expect(boxes(page).and(page.locator(':checked'))).toHaveCount(1)

  await box(page, '牛肉').uncheck()
  await box(page, '小麥／麩質').check()
  await page.reload()
  await expect(box(page, '牛肉')).not.toBeChecked()
  await expect(box(page, '小麥／麩質')).toBeChecked()
  await expect(card(page)).toContainText('小麦・グルテン')
  expect(await page.evaluate(() => [localStorage.getItem('sanin27-diet-0'), localStorage.getItem('sanin27-diet-14')])).toEqual(['0', '1'])
})

test('content:food 全螢幕展示與目前的卡片相同，可只用鍵盤操作', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./')
  await box(page, '蛋類').focus()
  await page.keyboard.press('Space')
  await expect(box(page, '蛋類')).toBeChecked()
  await chapter(page).getByRole('combobox', { name: '避免原因' }).selectOption('allergy')
  await chapter(page).getByRole('button', { name: '全螢幕展示' }).press('Enter')
  const dialog = page.getByRole('dialog', { name: '蛋類' })
  await expect(dialog.locator('[lang=ja]')).toHaveText(/^卵に食物アレルギーがあります。/)
  await expect(dialog.getByRole('link')).toHaveCount(0)
})

test('content:food 瀏覽器無法儲存時提示，卡片仍可使用', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('full', 'QuotaExceededError')
    }
  })
  await page.goto('./')
  await box(page, '牛肉').check()
  await expect(chapter(page).getByRole('alert')).toContainText('瀏覽器無法儲存')
  await expect(card(page)).toContainText('牛肉エキス')
})

test('content:food 記住避免原因，過敏者重新開啟後仍是過敏說法', async ({ page }) => {
  await page.goto('./')
  const reason = chapter(page).getByRole('combobox', { name: '避免原因' })
  const stored = () => page.evaluate(() => localStorage.getItem('sanin27-dietReason'))
  // 沒有資料（包含由舊版更新）時為個人偏好，開啟頁面不寫入
  await expect(reason).toHaveValue('preference')
  expect(await stored()).toBeNull()

  await box(page, '蛋類').check()
  await reason.selectOption('allergy')
  expect(await stored()).toBe('allergy')
  await page.reload()
  await expect(reason).toHaveValue('allergy')
  await expect(card(page)).toContainText('卵に食物アレルギーがあります。')

  await reason.selectOption('preference')
  await page.reload()
  await expect(reason).toHaveValue('preference')
  await expect(card(page)).toContainText('卵は食べられません。')

  // 不合法的值回到個人偏好
  await page.evaluate(() => localStorage.setItem('sanin27-dietReason', 'unknown'))
  await page.reload()
  await expect(reason).toHaveValue('preference')
})
