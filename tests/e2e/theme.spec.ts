import { expect, test, type Page } from '@playwright/test'

const root = (page: Page) => page.locator('html')
const themeButton = (page: Page) => page.getByRole('button', { name: /^色彩模式/ })
const largeButton = (page: Page) => page.getByRole('button', { name: '大字模式' })
const stored = (page: Page, key: string) => page.evaluate((name) => localStorage.getItem(name), `sanin27-${key}`)

test.describe('theme', () => {
  test('自動模式跟隨裝置，裝置改變時立即更新', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto('./')
    await expect(themeButton(page)).toHaveAccessibleName('色彩模式：自動')
    await expect(root(page)).toHaveAttribute('data-theme', 'light')

    await page.emulateMedia({ colorScheme: 'dark' })
    await expect(root(page)).toHaveAttribute('data-theme', 'dark')
  })

  test('依自動、深色、淺色切換，重新開啟後保留', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto('./')

    for (const [value, label, applied] of [
      ['dark', '深色', 'dark'],
      ['light', '淺色', 'light'],
      ['auto', '自動', 'light'],
    ]) {
      await themeButton(page).click()
      expect(await stored(page, 'theme')).toBe(value)
      await page.reload()
      await expect(themeButton(page)).toHaveAccessibleName(`色彩模式：${label}`)
      await expect(root(page)).toHaveAttribute('data-theme', applied)
    }
  })

  test('指定淺色時不受裝置深色設定影響', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('sanin27-theme', 'light'))
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.goto('./')
    await expect(root(page)).toHaveAttribute('data-theme', 'light')
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(238, 243, 246)')
  })

  test('大字模式放大文字並保留，可只用鍵盤操作', async ({ page }) => {
    await page.goto('./')
    await expect(root(page)).toHaveCSS('font-size', '16px')
    await expect(largeButton(page)).toHaveAttribute('aria-pressed', 'false')

    // 依序經過「跳到內容」與網站名稱
    for (const link of ['跳到內容', '山陰・山陽 2027']) {
      await page.keyboard.press('Tab')
      await expect(page.getByRole('link', { name: link })).toBeFocused()
    }
    await page.keyboard.press('Tab')
    await expect(page.getByRole('button', { name: '全站搜尋' })).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(largeButton(page)).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(root(page)).toHaveCSS('font-size', '20px')
    expect(await stored(page, 'large')).toBe('1')

    await page.reload()
    await expect(root(page)).toHaveCSS('font-size', '20px')
    await expect(largeButton(page)).toHaveAttribute('aria-pressed', 'true')

    await largeButton(page).click()
    await expect(root(page)).toHaveCSS('font-size', '16px')
    expect(await stored(page, 'large')).toBe('0')
  })

  test('瀏覽器禁止儲存時仍可切換', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new DOMException('blocked', 'SecurityError')
        },
      })
    })
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto('./')
    await themeButton(page).click()
    await expect(root(page)).toHaveAttribute('data-theme', 'dark')
  })

  for (const theme of ['light', 'dark']) {
    test(`${theme} 配色的對比足夠`, async ({ page }) => {
      await page.addInitScript((value) => localStorage.setItem('sanin27-theme', value), theme)
      await page.goto('./')
      await expect(root(page)).toHaveAttribute('data-theme', theme)

      const failures = await page.evaluate(() => {
        const style = getComputedStyle(document.documentElement)
        const probe = document.body.appendChild(document.createElement('i'))
        const luminance = (name: string) => {
          if (!style.getPropertyValue(name)) throw new Error(`沒有定義 ${name}`)
          probe.style.color = `var(${name})`
          const [r, g, b] = getComputedStyle(probe)
            .color.match(/[\d.]+/g)!
            .map((channel) => Number(channel) / 255)
            .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
          return 0.2126 * r + 0.7152 * g + 0.0722 * b
        }
        const contrast = (a: string, b: string) => {
          const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y)
          return (light + 0.05) / (dark + 0.05)
        }
        // 文字須達 4.5:1；圖形與欄位邊框須達 3:1
        const text: [string, string][] = [
          ...['bg', 'card', 'field'].flatMap((surface): [string, string][] =>
            ['ink', 'muted', 'link'].map((ink) => [`--color-${ink}`, `--color-${surface}`]),
          ),
          ['--color-ok', '--color-card'],
          ...['primary', 'selected', 'control', 'bar', 'chip', 'notice', 'sos'].map((name): [string, string] => [
            `--color-${name}-ink`,
            `--color-${name}`,
          ]),
          ['--scene-ink', '--scene-sky'],
          ['--scene-ink', '--scene-sky-low'],
          ['--color-ink', '--map-sea'],
          ['--color-ink', '--map-land'],
        ]
        const graphics: [string, string][] = [
          ['--color-field-line', '--color-card'],
          ['--map-line', '--map-land'],
        ]
        const check = (pairs: [string, string][], minimum: number) =>
          pairs
            .map(([a, b]) => ({ pair: `${a} / ${b}`, ratio: contrast(a, b), minimum }))
            .filter(({ ratio }) => ratio < minimum)
        return [...check(text, 4.5), ...check(graphics, 3)]
      })
      expect(failures).toEqual([])
    })
  }
})
