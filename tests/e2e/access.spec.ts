import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Page } from '@playwright/test'

test.describe('FR-016', () => {
  for (const theme of ['light', 'dark'] as const)
    test(`列印（${theme === 'dark' ? '深色' : '淺色'}設定）：內容完整、一律淺色，列印後恢復原狀`, async ({ page }) => {
      await page.addInitScript((value) => localStorage.setItem('sanin27-theme', value), theme)
      await page.goto('./')
      // 使用者選擇隱藏的內容除外：單人模式、求助情境等
      const text = () =>
        page.evaluate(() => {
          const skip = 'nav, dialog, button:not([data-search="item"]), option, [hidden], [data-print="off"]'
          const walker = document.createTreeWalker(document.querySelector('main')!, NodeFilter.SHOW_TEXT)
          const hidden: string[] = []
          let shown = 0
          while (walker.nextNode()) {
            const node = walker.currentNode
            const parent = node.parentElement!
            if (!node.textContent!.trim() || parent.closest(skip)) continue
            const range = document.createRange()
            range.selectNodeContents(node)
            const visible = parent.checkVisibility({ contentVisibilityAuto: true, opacityProperty: true, visibilityProperty: true })
            if (visible && range.getClientRects().length) shown++
            else hidden.push(node.textContent!.trim())
          }
          return { shown, hidden }
        })
      const open = () => page.locator('details').evaluateAll((all) => all.map((item) => (item as HTMLDetailsElement).open))
      const before = await open()
      expect(before).toContain(false)
      expect((await text()).hidden.length).toBeGreaterThan(20)

      // 列印對話框會依序觸發這兩個事件
      await page.emulateMedia({ media: 'print' })
      await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')))
      const printed = await text()
      expect(printed.hidden).toEqual([])
      expect(printed.shown).toBeGreaterThan(1000)
      await expect(page.getByRole('button', { name: /すみません/ })).toBeVisible()
      await expect(page.getByRole('button', { name: '匯出清單' })).toBeHidden()
      await expect(page.getByRole('navigation')).toHaveCount(0)
      // 日期列疊在插畫上，插畫不列印時會蓋住標題
      await expect(page.getByRole('radiogroup', { name: '選擇日期' })).toBeHidden()
      const colors = await page.evaluate(() => {
        const { backgroundColor, color } = getComputedStyle(document.body)
        return [backgroundColor, color, document.documentElement.scrollWidth <= innerWidth]
      })
      expect(colors).toEqual(['rgb(255, 255, 255)', 'rgb(18, 49, 79)', true])

      await page.evaluate(() => window.dispatchEvent(new Event('afterprint')))
      expect(await open()).toEqual(before)
    })

  for (const width of [390, 1440])
    test(`${width}px 全站可只用鍵盤操作，焦點看得見且有報讀名稱`, async ({ page }) => {
      test.setTimeout(120_000)
      await page.setViewportSize({ width, height: 844 })
      await page.goto('./')
      await page.evaluate(() => document.querySelectorAll('details').forEach((details) => (details.open = true)))
      await page.locator('#route').scrollIntoViewIfNeeded()
      await expect(page.locator('#route [data-stop]')).not.toHaveCount(0)
      await page.evaluate(() => {
        scrollTo(0, 0)
        ;(document.activeElement as HTMLElement | null)?.blur()
      })

      const expected = await page.evaluate(() => {
        const groups = new Set<string>()
        const all = [...document.querySelectorAll<HTMLElement>('a[href], button, input, select, textarea, summary, [tabindex]')].filter((el) => {
          if (el.tabIndex < 0 || !el.checkVisibility() || (el as HTMLButtonElement).disabled) return false
          // 一組單選鈕只停留一次
          if (!(el instanceof HTMLInputElement) || el.type !== 'radio') return true
          if (!el.checked || groups.has(el.name)) return false
          return Boolean(groups.add(el.name))
        })
        all.forEach((el, index) => (el.dataset.tab = String(index)))
        return all.length
      })
      expect(expected).toBeGreaterThan(200)

      const problems: string[] = []
      for (let index = 0; index < expected; index++) {
        await page.keyboard.press('Tab')
        const problem = await page.evaluate((order) => {
          const el = document.activeElement as HTMLElement
          const name = el.getAttribute('aria-label') ?? ((el as HTMLInputElement).labels?.[0]?.textContent || el.textContent)
          if (el.dataset.tab !== String(order)) return `第 ${order} 個應聚焦的元件沒有輪到，停在 ${el.outerHTML.slice(0, 100)}`
          if (!name?.trim()) return `沒有報讀名稱：${el.outerHTML.slice(0, 100)}`
          // 看不見的單選鈕由旁邊的文字顯示外框，勾選框由整個選項顯示
          const type = el instanceof HTMLInputElement ? el.type : ''
          const face = type === 'radio' ? el.nextElementSibling! : type === 'checkbox' ? el.closest('label')! : el
          const { outlineStyle, outlineWidth } = getComputedStyle(face)
          if (outlineStyle === 'none' || parseFloat(outlineWidth) < 2) return `焦點沒有外框：${name.trim()}`
          // 不可被固定的工具列或快速列完全遮住
          const { left, top, right, bottom } = face.getBoundingClientRect()
          const points = [0.1, 0.5, 0.9].flatMap((x) => [0.1, 0.5, 0.9].map((y) => [left + (right - left) * x, top + (bottom - top) * y]))
          const seen = points.some(([x, y]) => {
            const hit = document.elementFromPoint(x, y)
            return hit && (face.contains(hit) || hit.contains(face) || hit === el)
          })
          return seen ? '' : `焦點被遮住：${name.trim().slice(0, 40)}（${Math.round(top)}）`
        }, index)
        if (problem) problems.push(problem)
        if (problems.length > 9) break
      }
      expect(problems).toEqual([])
    })
})

/** 畫面存放位置，不列入版本控制 */
const SCREENS = join(import.meta.dirname, '../../node_modules/.tmp/screens')

interface Screen {
  name: string
  width: number
  height: number
  theme?: 'dark'
  large?: true
  open: (page: Page) => Promise<unknown>
}

const top = (page: Page) => page.goto('./')
const map = async (page: Page) => {
  await page.goto('./#route')
  await page.getByRole('radiogroup', { name: '地圖日期' }).getByRole('radio').nth(1).check()
  await expect(page.locator('#route [data-stop]')).not.toHaveCount(0)
  await expect(page.locator('#route').getByText('地圖已可離線使用')).toBeVisible({ timeout: 15_000 })
  // 等地圖停止移動
  await page.waitForTimeout(1500)
}
const help = async (page: Page) => {
  await page.goto('./#help')
  await page.locator('#help').getByRole('button', { name: '全螢幕展示' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
}

const phone = { width: 390, height: 844 }
const desktop = { width: 1280, height: 900 }
const SCREEN_LIST: readonly Screen[] = [
  { name: '手機-淺色', ...phone, open: top },
  { name: '手機-深色', ...phone, theme: 'dark', open: top },
  { name: '手機-大字', ...phone, large: true, open: top },
  { name: '桌面-淺色', ...desktop, open: top },
  { name: '桌面-深色', ...desktop, theme: 'dark', open: top },
  { name: '求助卡', ...phone, open: help },
  { name: '求助卡-大字', ...phone, large: true, open: help },
  { name: '手機地圖-淺色', width: 390, height: 1300, open: map },
  { name: '手機地圖-深色', width: 390, height: 1300, theme: 'dark', open: map },
  { name: '桌面地圖-淺色', width: 1280, height: 1060, open: map },
  { name: '桌面地圖-深色', width: 1280, height: 1060, theme: 'dark', open: map },
]

test.describe('FR-021', () => {
  for (const { name, width, height, theme = 'light', large, open } of SCREEN_LIST)
    test(`產生對照畫面：${name}`, async ({ page }) => {
      mkdirSync(SCREENS, { recursive: true })
      await page.addInitScript(
        ([mode, size]) => {
          localStorage.setItem('sanin27-theme', mode)
          localStorage.setItem('sanin27-large', size)
        },
        [theme, large ? '1' : '0'],
      )
      await page.setViewportSize({ width, height })
      await open(page)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      await page.screenshot({ path: join(SCREENS, `${name}.png`) })
    })
})
