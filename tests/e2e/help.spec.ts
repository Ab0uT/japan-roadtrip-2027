import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Page } from '@playwright/test'

type Language = 'both' | 'ja' | 'en'
const legacy = JSON.parse(readFileSync(join(import.meta.dirname, '../fixtures/legacy-expected.json'), 'utf8')) as {
  help: { title: string; cards: Record<Language, { lang: string | null; text: string }[]> }[]
}

const chapter = (page: Page) => page.locator('#help')
const situation = (page: Page) => chapter(page).getByRole('combobox', { name: '情境' })

/** 記錄被按下的撥號連結並阻止開啟，測試不會真的撥號 */
async function blockCalls(page: Page) {
  await page.addInitScript(() => {
    const dialed: string[] = []
    Object.assign(window, { dialed })
    addEventListener('click', (event) => {
      const link = (event.target as Element).closest?.('a[href^="tel:"]')
      if (!link) return
      event.preventDefault()
      dialed.push(link.getAttribute('href')!)
    }, true)
  })
}

test('content:help 可選 11 種情境與三種語言，畫面文字與舊版相同', async ({ page }) => {
  await page.goto('./')
  const language = chapter(page).getByRole('combobox', { name: '語言' })
  await expect(situation(page).locator('option')).toHaveText(legacy.help.map(({ title }) => title))
  await expect(language.locator('option')).toHaveText(['日文＋英文', '日文', '英文'])
  await expect(chapter(page).getByRole('button')).toHaveText(['全螢幕展示', '日語朗讀', '英文朗讀', '複製文字'])

  const card = chapter(page).locator('[aria-live=polite]')
  for (const { title, cards } of legacy.help) {
    await situation(page).selectOption({ label: title })
    for (const value of ['both', 'ja', 'en'] as const) {
      await language.selectOption(value)
      await expect(card).toHaveText(cards[value].map(({ text }) => text).join(''))
    }
  }
})

test('content:help 全螢幕求助卡依情境顯示 119 或 110', async ({ page }) => {
  await blockCalls(page)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./')
  const numbers: Record<string, string> = { 需要救護車: '119', 發生交通事故: '110', 有人失去意識: '119', 有人受傷: '119' }

  for (const { title } of legacy.help) {
    await situation(page).selectOption({ label: title })
    await chapter(page).getByRole('button', { name: '全螢幕展示' }).click()
    const dialog = page.getByRole('dialog', { name: title })
    await expect(dialog).toBeVisible()
    const call = dialog.getByRole('link')
    if (numbers[title]) {
      await expect(call).toHaveText(`撥打 ${numbers[title]}`)
      await expect(call).toHaveAttribute('href', `tel:${numbers[title]}`)
      await expect(call).toBeInViewport({ ratio: 1 })
    } else await expect(call).toHaveCount(0)
    await page.keyboard.press('Escape')
    await expect(page.locator('dialog[open]')).toHaveCount(0)
    await expect(page.locator('#help dialog')).toHaveCount(0)
  }
  // 展示與關閉都不會自動撥號
  expect(await page.evaluate(() => (window as unknown as { dialed: string[] }).dialed)).toEqual([])
})

test.describe('FR-015', () => {
  const field = (page: Page, name: string) => chapter(page).getByRole('textbox', { name })
  const calls = (page: Page) => chapter(page).getByRole('link', { name: /^(租車救援|保險救援|緊急聯絡人) / })

  test('填入電話後出現撥號連結，重新開啟仍保留，清空後消失', async ({ page }) => {
    await blockCalls(page)
    const requests: string[] = []
    await page.goto('./')
    await expect(calls(page)).toHaveCount(0)

    page.on('request', (request) => requests.push(request.url()))
    await field(page, '租車救援電話').fill('000-0000-0000')
    await field(page, '保險救援電話').fill('+81 00-0000-0001')
    await field(page, '緊急聯絡人電話').fill('000-0002 分機 9')
    await field(page, '今晚住宿／目前地址').fill('測試地址')
    // 填寫的資料不會傳到外部
    expect(requests).toEqual([])

    const expected = ['租車救援 00000000000', '保險救援 +810000000001', '緊急聯絡人 0000002']
    for (let visit = 0; visit < 2; visit++) {
      await expect(calls(page)).toHaveText(expected)
      expect(await calls(page).evaluateAll((links) => links.map((a) => [a.getAttribute('href'), a.getAttribute('target')]))).toEqual([
        ['tel:00000000000', null],
        ['tel:+810000000001', null],
        ['tel:0000002', null],
      ])
      await expect(field(page, '租車救援電話')).toHaveValue('000-0000-0000')
      await expect(field(page, '緊急聯絡人電話')).toHaveValue('000-0002 分機 9')
      await expect(field(page, '今晚住宿／目前地址')).toHaveValue('測試地址')
      if (visit === 0) await page.reload()
    }

    await calls(page).first().click()
    expect(await page.evaluate(() => (window as unknown as { dialed: string[] }).dialed)).toEqual(['tel:00000000000'])

    await field(page, '租車救援電話').fill('')
    await field(page, '保險救援電話').fill('   ')
    await field(page, '緊急聯絡人電話').fill('待補')
    await expect(calls(page)).toHaveCount(0)
    await expect(chapter(page).getByText('號碼不完整，還不能撥打')).toHaveCount(1)
  })

  test('瀏覽器無法儲存時提示，連結仍可使用', async ({ page }) => {
    await page.addInitScript(() => {
      Storage.prototype.setItem = () => {
        throw new DOMException('full', 'QuotaExceededError')
      }
    })
    await page.goto('./')
    await field(page, '租車救援電話').fill('000-0000')
    await expect(chapter(page).getByRole('alert')).toContainText('瀏覽器無法儲存')
    await expect(calls(page)).toHaveText(['租車救援 0000000'])
  })
})
