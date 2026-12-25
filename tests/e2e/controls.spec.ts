import { execFileSync } from 'node:child_process'
import { expect, test, type Page } from '@playwright/test'
import { preview, type PreviewServer } from 'vite'

// 網站還沒有使用這些控制項，因此另外建置 tests/harness/controls.html
let server: PreviewServer
let url: string

test.beforeAll(async () => {
  const { parallelIndex } = test.info()
  const outDir = `node_modules/.tmp/controls-${parallelIndex}`
  // Playwright 的模組載入器與 Babel 衝突，必須在獨立程序建置
  execFileSync(process.execPath, [
    'node_modules/vite/bin/vite.js',
    'build',
    '--config=tests/harness/vite.config.ts',
    `--outDir=${outDir}`,
    '--logLevel=error',
  ])
  server = await preview({
    configFile: false,
    base: '/japan-roadtrip-2027/',
    build: { outDir },
    preview: { port: 4180 + parallelIndex, strictPort: true },
  })
  url = new URL('tests/harness/controls.html', server.resolvedUrls!.local[0]).href
})

test.afterAll(async () => {
  await server.close()
})

async function open(page: Page, { theme = 'light', large = false } = {}) {
  await page.addInitScript(
    ([themeValue, largeValue]) => {
      localStorage.setItem('sanin27-theme', themeValue)
      localStorage.setItem('sanin27-large', largeValue)
    },
    [theme, large ? '1' : '0'],
  )
  await page.goto(url)
  await expect(page.getByRole('main')).toBeVisible()
}

const state = async (page: Page) => JSON.parse(await page.locator('output').innerText())

test.describe('controls', () => {
  test('只用鍵盤可依序操作每個控制項', async ({ page }) => {
    await open(page)
    const focused = page.locator(':focus')
    const tab = async (role: Parameters<Page['getByRole']>[0], name: string) => {
      await page.keyboard.press('Tab')
      await expect(page.getByRole(role, { name, exact: true }).and(focused), name).toHaveCount(1)
    }

    await tab('button', '開啟當日導航')
    await page.keyboard.press('Enter')
    await page.keyboard.press('Space')
    expect((await state(page)).presses).toBe(2)

    await tab('button', '複製文字')
    await tab('button', '緊急求助')
    // 停用的按鈕不會取得焦點
    await tab('link', '用外部地圖導航')
    await tab('button', '搜尋')
    await page.keyboard.press('Enter')
    await expect(focused).toHaveAttribute('aria-pressed', 'true')

    await tab('radio', 'A 島根精簡版')
    await page.keyboard.press('ArrowRight')
    expect((await state(page)).route).toBe('full')

    await tab('radio', '5/18 二')
    await page.keyboard.press('ArrowRight')
    expect((await state(page)).day).toBe('3')
    await tab('radio', '5/19 三')

    await tab('combobox', '旅行模式')
    await page.keyboard.press('ArrowDown')
    expect((await state(page)).status).toBe('準備中')
    await tab('combobox', '護照狀態')
    await tab('link', '地圖／評論')
    await tab('link', '119')
  })

  test('焦點位置看得見', async ({ page }) => {
    await open(page)
    await page.keyboard.press('Tab')
    await expect(page.locator(':focus')).toHaveCSS('outline-style', 'solid')
    await page.getByRole('button', { name: '搜尋' }).focus()
    await page.keyboard.press('Tab')
    await expect(page.locator(':focus + span')).toHaveCSS('outline-style', 'solid')
  })

  test('群組、表格與進度有正確的報讀內容', async ({ page }) => {
    await open(page)
    await expect(page.getByRole('radiogroup', { name: '路線' }).getByRole('radio')).toHaveCount(2)
    await expect(page.getByRole('radiogroup', { name: '日期', exact: true }).getByRole('radio')).toHaveCount(5)

    const table = page.getByRole('table', { name: '費用明細' })
    await expect(table.getByRole('columnheader')).toHaveText(['項目', '說明', '金額（NT$）'])
    await expect(table.getByRole('rowheader')).toHaveText(['機票行李', '住宿', '全團總額'])

    const progress = page.getByRole('progressbar', { name: '適用必要事項', exact: true })
    await expect(progress).toHaveAttribute('aria-valuenow', '2')
    await expect(progress).toHaveAttribute('aria-valuemax', '19')
    await expect(progress).toHaveAttribute('aria-valuetext', '已處理 2 / 19')
  })

  test('提示訊息會報讀，3 秒後消失，重複顯示時重新計時', async ({ page }) => {
    await page.clock.install()
    await open(page)
    const status = page.locator('[role="status"]')
    const copy = page.getByRole('button', { name: '複製文字' })
    await expect(status).toBeAttached()
    await expect(status).toBeEmpty()

    await copy.click()
    await expect(status).toHaveText('已複製')
    await page.clock.runFor(2000)
    await copy.click()
    await page.clock.runFor(2000)
    await expect(status).toHaveText('已複製')
    await page.clock.runFor(1500)
    await expect(status).toBeEmpty()
  })

  for (const theme of ['light', 'dark'])
    for (const large of [false, true])
      for (const width of [320, 390, 1280])
        test(`尺寸足夠且文字不截斷：${theme}${large ? '、大字' : ''}、${width}px`, async ({ page }) => {
          await page.setViewportSize({ width, height: 900 })
          await open(page, { theme, large })
          await page.getByRole('button', { name: '複製文字' }).click()

          const problems = await page.evaluate(() => {
            const found: string[] = []
            const name = (el: Element) => `${el.tagName} ${el.textContent.slice(0, 20)}`
            if (document.documentElement.scrollWidth > innerWidth) found.push('頁面出現水平捲動')

            for (const el of document.querySelectorAll('main > button, main > a, input, select')) {
              const { width, height } = el.getBoundingClientRect()
              if (width < 44 || height < 44) found.push(`觸控範圍 ${width}×${height}：${name(el)}`)
            }
            for (const cell of document.querySelectorAll('td')) {
              const lines = document.createRange()
              lines.selectNodeContents(cell)
              if (/^[\d,]+$/.test(cell.textContent) && lines.getClientRects().length > 1)
                found.push(`數字被拆成兩行：${cell.textContent}`)
            }
            for (const el of document.querySelectorAll('main *')) {
              if (el instanceof HTMLSelectElement || el.closest('svg')) continue
              if (el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0) found.push(`文字超出寬度：${name(el)}`)
              if (el.scrollHeight > el.clientHeight + 1 && getComputedStyle(el).overflowY !== 'visible')
                found.push(`文字超出高度：${name(el)}`)
            }
            return found
          })
          expect(problems).toEqual([])
        })
})
