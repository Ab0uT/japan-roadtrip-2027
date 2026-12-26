import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Page } from '@playwright/test'

const legacy = readFileSync(join(import.meta.dirname, '../fixtures/legacy-v5.2.html'), 'utf8')

const segment = (page: Page) => page.getByRole('radiogroup', { name: '切換路線' })
const pageDays = (page: Page) => page.getByRole('radiogroup', { name: '選擇日期' })
const select = (page: Page) => page.getByRole('combobox', { name: '切換路線' })
const openDays = (page: Page) =>
  page.locator('#days details').evaluateAll((nodes) => nodes.map((node) => (node as HTMLDetailsElement).open))
const stored = (page: Page) => page.evaluate(() => localStorage.getItem('sanin27-routeMode'))

async function expectRoute(page: Page, route: 'short' | 'full') {
  const short = route === 'short'
  await expect(select(page)).toHaveValue(route)
  await expect(segment(page).getByRole('radio', { name: 'A 島根精簡版' })).toBeChecked({ checked: short })
  await expect(segment(page).getByRole('radio', { name: 'B 完整環狀' })).toBeChecked({ checked: !short })
  expect(await openDays(page)).toEqual([short, !short])
}

test.describe('FR-003', () => {
  test('預設 A；兩處切換同步，重新開啟後保留', async ({ page }) => {
    await page.goto('./')
    await expectRoute(page, 'short')

    await segment(page).getByRole('radio', { name: 'B 完整環狀' }).check()
    await expectRoute(page, 'full')
    expect(await stored(page)).toBe('full')
    await page.reload()
    await expectRoute(page, 'full')

    await select(page).selectOption('short')
    await expectRoute(page, 'short')
    await page.reload()
    await expectRoute(page, 'short')
  })

  test('沿用舊版儲存的路線；內容不正確時使用 A', async ({ page }) => {
    await page.goto('./')
    for (const [value, route] of [
      ['full', 'full'],
      ['unknown', 'short'],
    ] as const) {
      await page.evaluate((item) => localStorage.setItem('sanin27-routeMode', item), value)
      await page.reload()
      await expectRoute(page, route)
    }
  })

  test('未選的路線仍可手動展開，換日期不會收合', async ({ page }) => {
    await page.goto('./')
    await page.locator('#days summary').nth(1).click()
    expect(await openDays(page)).toEqual([true, true])
    await pageDays(page).getByRole('radio', { name: '5/20' }).check()
    expect(await openDays(page)).toEqual([true, true])
  })

  test('每天的站點與導航和舊版相同', async ({ page }) => {
    await page.goto('./')
    const expected = await page.evaluate((html) => {
      const doc = new DOMParser().parseFromString(html, 'text/html')
      return [...doc.querySelectorAll('#route details')].map((details) =>
        [...details.querySelectorAll('tbody tr')].map((row) => ({
          stops: row.children[1].textContent.split('→').map((stop) => stop.trim()),
          url: row.querySelector('a')!.getAttribute('href')!,
        })),
      )
    }, legacy)
    // 參數順序不影響導航
    const parse = (url: string) => {
      const { origin, pathname, searchParams } = new URL(url)
      return { page: origin + pathname, params: Object.fromEntries(searchParams) }
    }

    for (const [index, name] of ['A 島根精簡版', 'B 完整環狀'].entries()) {
      await segment(page).getByRole('radio', { name }).check()
      expect(expected[index]).toHaveLength(5)
      for (const [day, { stops, url }] of expected[index].entries()) {
        await pageDays(page).getByRole('radio', { name: `5/${17 + day}` }).check()
        await expect(page.getByText(`第 ${day + 1} 天，5/${17 + day}`)).toBeVisible()
        await expect(page.getByRole('list', { name: '當日路線' }).getByRole('listitem')).toHaveText(stops)
        const href = await page.getByRole('link', { name: '開啟當日導航' }).getAttribute('href')
        expect(parse(href!)).toEqual(parse(url))
      }
    }
  })
})
