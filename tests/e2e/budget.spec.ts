import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Page } from '@playwright/test'

const fixture = (name: string) => readFileSync(join(import.meta.dirname, '../fixtures', name), 'utf8')
const legacyHtml = fixture('legacy-v5.2.html')
const { budget: legacy } = JSON.parse(fixture('legacy-expected.json')) as {
  budget: {
    combinations: {
      route: 'short' | 'full'
      people: number
      fields: Record<string, string>
      breakdown: Record<string, string>
      total: string
      perPerson: string
    }[]
  }
}

const calculator = (page: Page) => page.getByRole('group', { name: '預算試算' })
const field = (page: Page, label: string) => calculator(page).getByRole('spinbutton', { name: label, exact: true })
const people = (page: Page) => calculator(page).getByRole('combobox', { name: '同行人數' })
const route = (page: Page) => page.locator('#overview').getByRole('combobox', { name: '切換路線' })
const perPerson = (page: Page) => calculator(page).getByRole('status').filter({ hasText: '每人平均' })
const total = (page: Page) => calculator(page).getByRole('row', { name: /全團總額/ }).getByRole('cell')
const stored = (page: Page) =>
  page.evaluate(() =>
    Object.fromEntries(
      Object.entries(localStorage)
        .filter(([key]) => key.startsWith('sanin27-v5-budget-'))
        .map(([key, value]) => [key.replace('sanin27-v5-budget-', ''), value]),
    ),
  )

async function open(page: Page) {
  await page.goto('./')
  await calculator(page).getByText('調整估算值').click()
}

test('budget 欄位名稱、範圍與預設值和舊版相同', async ({ page }) => {
  await open(page)
  const expected = await page.evaluate((html) => {
    const doc = new DOMParser().parseFromString(html, 'text/html')
    return [...doc.querySelectorAll<HTMLInputElement>('#budget .calc input')].map((input) => [
      input.closest('label')!.textContent,
      input.min,
      input.max,
      input.step,
    ])
  }, legacyHtml)
  const actual = await calculator(page)
    .locator('input')
    .evaluateAll((inputs) =>
      (inputs as HTMLInputElement[]).map((input) => [input.closest('label')!.textContent, input.min, input.max, input.step]),
    )
  expect(expected).toHaveLength(12)
  expect(actual).toEqual(expected)
  await expect(perPerson(page)).toContainText('NT$49,127')
  await expect(total(page)).toHaveText('NT$49,127')
})

test('budget 12 種人數與路線組合的畫面和儲存內容與舊版相同', async ({ page }) => {
  await open(page)
  for (const expected of legacy.combinations) {
    await route(page).selectOption(expected.route)
    await people(page).selectOption(String(expected.people))
    await expect(total(page)).toHaveText(expected.total)
    await expect(perPerson(page)).toContainText(expected.perPerson)
    const rows = await calculator(page)
      .locator('tbody tr')
      .evaluateAll((nodes) => nodes.map((node) => [...node.children].map((cell) => cell.textContent)))
    expect(rows).toEqual(Object.entries(expected.breakdown))
    expect(await stored(page)).toEqual(expected.fields)
  }
})

test('budget 調整金額後總額立即更新，重新開啟後保留', async ({ page }) => {
  await open(page)
  await field(page, '機票＋行李／人').fill('9962')
  await expect(total(page)).toHaveText('NT$50,127')
  await field(page, '餐飲／人／日').fill('')
  await expect(total(page)).toHaveText('NT$46,127')
  await field(page, '餐飲／人／日').fill('-5')
  await expect(total(page)).toHaveText('NT$46,127')
  await field(page, '餐飲／人／日').fill('1000')
  await page.reload()
  await expect(total(page)).toHaveText('NT$51,127')
  await calculator(page).getByText('調整估算值').click()
  await expect(field(page, '機票＋行李／人')).toHaveValue('9962')
  await expect(field(page, '餐飲／人／日')).toHaveValue('1000')
})

test('budget 切換人數與路線只重設規格列出的欄位', async ({ page }) => {
  await open(page)
  await field(page, '機票＋行李／人').fill('9000')
  await field(page, '個人購物／人').fill('500')
  await field(page, '房間數').fill('5')
  await people(page).selectOption('4')
  await expect(field(page, '房間數')).toHaveValue('2')
  await expect(field(page, '租車基本費（全團）')).toHaveValue('16185')
  await expect(field(page, '個人購物／人')).toHaveValue('500')
  await expect(field(page, '機票＋行李／人')).toHaveValue('9000')

  // 首頁上方的路線切換也要重設
  await page.getByRole('radiogroup', { name: '切換路線' }).getByRole('radio', { name: 'B 完整環狀' }).check()
  await expect(people(page)).toHaveValue('4')
  await expect(field(page, '油資＋ETC＋停車（全團）')).toHaveValue('7000')
  await expect(field(page, '個人購物／人')).toHaveValue('11000')
  await expect(field(page, '機票＋行李／人')).toHaveValue('9000')
})

test('budget 恢復估算值：保留路線，B 路線購物為 11,000', async ({ page }) => {
  await open(page)
  for (const [mode, shopping, amount] of [
    ['full', '11000', 'NT$52,827'],
    ['short', '10000', 'NT$49,127'],
  ] as const) {
    await route(page).selectOption(mode)
    await people(page).selectOption('5')
    await field(page, '備用金／人').fill('1')
    await calculator(page).getByRole('button', { name: '恢復估算值' }).click()
    await expect(total(page)).toHaveText(amount)
    await expect(people(page)).toHaveValue('1')
    await expect(field(page, '個人購物／人')).toHaveValue(shopping)
    await expect(route(page)).toHaveValue(mode)
  }
})

test('budget 沿用舊版儲存的金額；內容不正確時使用估算值', async ({ page }) => {
  await page.addInitScript(() => {
    const values = { routeMode: 'full', 'v5-budget-people': '3', 'v5-budget-airfare': '7000', 'v5-budget-meal': 'abc', 'v5-budget-roads': '' }
    for (const [key, value] of Object.entries(values)) localStorage.setItem(`sanin27-${key}`, value)
  })
  await open(page)
  await expect(people(page)).toHaveValue('3')
  await expect(field(page, '機票＋行李／人')).toHaveValue('7000')
  await expect(field(page, '餐飲／人／日')).toHaveValue('800')
  await expect(field(page, '油資＋ETC＋停車（全團）')).toHaveValue('6500')
})

test('budget 瀏覽器無法儲存時仍可計算，並提示使用者', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new Error('blocked')
    }
  })
  await open(page)
  await people(page).selectOption('2')
  await expect(total(page)).toHaveText('NT$78,374')
  await expect(calculator(page).getByRole('alert')).toContainText('無法儲存')
})

test('budget 官方資料章的住宿連結會展開並前往候選清單', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('link', { name: '樂天旅遊住宿候選來源' }).click()
  await expect(page.getByRole('heading', { name: '四晚住宿候選' })).toBeInViewport()
})
