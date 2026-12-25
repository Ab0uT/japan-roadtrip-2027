import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Page } from '@playwright/test'

const legacy = readFileSync(join(import.meta.dirname, '../fixtures/legacy-v5.2.html'), 'utf8')
const legacyMain = legacy.slice(legacy.indexOf('<main'), legacy.indexOf('</main>'))

/** 舊版各章節，以及章節內的段落網址 */
const CHAPTERS = legacyMain
  .split('<section ')
  .slice(1)
  .map((html) => ({
    id: /id="([^"]+)"/.exec(html)![1],
    title: /<h2[^>]*>(.*?)<\/h2>/.exec(html)![1],
    anchors: [...html.matchAll(/<(?:h3|div|section|p)[^>]* id="([^"]+)"/g)].map((match) => match[1]),
  }))
const LEGACY_LINKS = [...new Set([...legacy.matchAll(/href="#([^"]+)"/g)].map((match) => match[1]))]

const PHONE = { width: 390, height: 844 }
const DESKTOP = { width: 1280, height: 900 }

/** 章節或段落停在工具列下方，沒有被遮住 */
async function expectAt(page: Page, id: string) {
  await expect
    .poll(
      () =>
        page.evaluate((target) => {
          const top = document.getElementById(target)!.getBoundingClientRect().top
          const toolbar = document.elementFromPoint(innerWidth - 40, 30)!.closest('[class*=toolbar]')!
          const bar = toolbar.getBoundingClientRect().bottom
          const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2
          return (top >= bar - 1 && top < bar + 40) || (atEnd && top >= bar - 1 && top < innerHeight)
        }, id),
      { message: `#${id} 沒有到達` },
    )
    .toBe(true)
}

test.describe('FR-002', () => {
  test('22 個章節的順序與標題和舊版相同', async ({ page }) => {
    await page.goto('./')
    const sections = await page
      .locator('main > section')
      .evaluateAll((nodes) => nodes.map((node) => ({ id: node.id, title: node.querySelector('h2')!.textContent })))
    expect(sections).toEqual(CHAPTERS.map(({ id, title }) => ({ id, title })))
    expect(sections).toHaveLength(22)
  })

  test('直接開啟舊版的每個網址都到達對應內容', async ({ page }) => {
    const targets = [...new Set([...CHAPTERS.map(({ id }) => id), ...LEGACY_LINKS])].filter((id) => id !== 'top')
    expect(targets.length).toBeGreaterThan(22)
    for (const id of targets) {
      // 先離開網站，確保每次都是重新開啟
      await page.goto('about:blank')
      await page.goto(`./#${id}`)
      await expectAt(page, id)
      const chapter = CHAPTERS.find((item) => item.id === id || legacyMain.split('<section ').some(
        (html) => html.startsWith(`id="${item.id}"`) && html.includes(` id="${id}"`),
      ))!
      expect(await page.evaluate((target) => document.getElementById(target)!.closest('section')!.id, id)).toBe(chapter.id)
    }
  })

  test('不存在或格式錯誤的網址停在頁首', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    for (const hash of ['no-such-chapter', '%E0%A4%A']) {
      await page.goto('about:blank')
      await page.goto(`./#${hash}`)
      await expect(page.getByRole('heading', { level: 1 })).toBeInViewport()
    }
    expect(errors).toEqual([])
  })

  test('手機：快速列到達各章節', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await page.goto('./')
    const bar = page.getByRole('navigation', { name: '快速列' })
    for (const [name, id] of [
      ['日語', 'language'],
      ['加油', 'fuel'],
      ['預算', 'budget'],
      ['清單', 'prep'],
    ]) {
      await bar.getByRole('link', { name }).click()
      await expectAt(page, id)
    }
    await page.getByRole('link', { name: '緊急求助', exact: true }).first().click()
    await expectAt(page, 'help')
  })

  test('手機：章節選單可到達全部章節', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await page.goto('./')
    const open = page.getByRole('button', { name: '章節' })
    const menu = page.getByRole('dialog', { name: '全部章節' })
    for (const { id } of CHAPTERS) {
      await open.click()
      await menu.locator(`a[href="#${id}"]`).click()
      await expect(menu).toBeHidden()
      await expectAt(page, id)
    }
  })

  test('手機：章節選單可只用鍵盤操作，Esc 關閉後焦點回到按鈕', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await page.goto('./')
    const open = page.getByRole('button', { name: '章節' })
    const menu = page.getByRole('dialog', { name: '全部章節' })
    await open.focus()
    await page.keyboard.press('Enter')
    await expect(menu).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
    await expect(open).toBeFocused()
  })

  test('桌面：側欄可到達全部章節，並標示目前章節', async ({ page }) => {
    await page.setViewportSize(DESKTOP)
    await page.goto('./')
    const sidebar = page.getByRole('navigation', { name: '全部章節' })
    for (const { id } of CHAPTERS) {
      const link = sidebar.locator(`a[href="#${id}"]`)
      await link.click()
      await expectAt(page, id)
    }
    await sidebar.locator('a[href="#fuel"]').click()
    await expect(sidebar.locator('[aria-current]')).toHaveAttribute('href', '#fuel')
  })

  for (const [name, size] of Object.entries({ 手機: PHONE, 桌面: DESKTOP }))
    test(`${name}：下拉選單可到達全部章節，重複選擇也有效`, async ({ page }) => {
      await page.setViewportSize(size)
      await page.goto('./')
      const jump = page.getByRole('combobox', { name: '前往章節' })
      await expect(jump.locator('option')).toHaveCount(23)
      for (const { id } of CHAPTERS) {
        await jump.selectOption(id)
        await expectAt(page, id)
        await expect(jump).toHaveValue('')
      }
      await page.evaluate(() => scrollTo(0, 0))
      await jump.selectOption(CHAPTERS.at(-1)!.id)
      await expectAt(page, CHAPTERS.at(-1)!.id)
    })

  for (const width of [320, 390, 768, 1024, 1440])
    for (const [theme, large, route] of [
      ['light', '0', 'short'],
      ['dark', '0', 'full'],
      ['light', '1', 'full'],
      ['dark', '1', 'short'],
    ])
      test(`版面正確：${width}px、${theme}、${route}${large === '1' ? '、大字' : ''}`, async ({ page }) => {
        await page.addInitScript(
          ([themeValue, largeValue, routeValue]) => {
            localStorage.setItem('sanin27-theme', themeValue)
            localStorage.setItem('sanin27-large', largeValue)
            localStorage.setItem('sanin27-routeMode', routeValue)
          },
          [theme, large, route],
        )
        await page.setViewportSize({ width, height: 900 })
        await page.goto('./')
        await expect(page.getByRole('navigation', { name: '快速列' })).toBeVisible({ visible: width < 1024 })
        await expect(page.getByRole('navigation', { name: '全部章節' })).toBeVisible({ visible: width >= 1024 })

        const problems = await page.evaluate(() => {
          const found: string[] = []
          const lines = (el: Element) => {
            const range = document.createRange()
            range.selectNodeContents(el)
            return new Set([...range.getClientRects()].map(({ top }) => Math.round(top))).size
          }
          for (const el of document.querySelectorAll('h1, [class*=toolbar] a[href="#help"]'))
            if (lines(el) > 1) found.push(`詞組被拆成兩行：${el.textContent}`)
          const visible = (el: Element) => el.checkVisibility() && el.getBoundingClientRect().width > 0
          if (document.documentElement.scrollWidth > innerWidth) found.push('頁面出現水平捲動')
          for (const el of document.querySelectorAll('nav a, nav button, [class*=toolbar] a, [class*=toolbar] button')) {
            if (!visible(el)) continue
            const { height, left, right } = el.getBoundingClientRect()
            if (height < 44 && !el.className.includes('brand')) found.push(`觸控高度 ${height}：${el.textContent}`)
            if (left < 0 || right > innerWidth) found.push(`超出畫面：${el.textContent}`)
            if (el.scrollWidth > el.clientWidth + 1) found.push(`文字截斷：${el.textContent}`)
          }
          // 標題不可壓到鳥居與夕陽
          const text = document.createRange()
          text.selectNodeContents(document.querySelector('h1')!.parentElement!)
          const boxes = [...text.getClientRects()]
          for (const part of document.querySelectorAll('header :is([data-part=torii], [data-part=sun], [data-part=moon])')) {
            if (!visible(part)) continue
            const art = part.getBoundingClientRect()
            if (boxes.some((b) => b.right > art.left && b.left < art.right && b.bottom > art.top && b.top < art.bottom))
              found.push(`標題壓到插畫：${part.getAttribute('data-part')}`)
          }
          // 日期列不可蓋到太陽或月亮
          const row = document.querySelector('header [role=radiogroup]')!.getBoundingClientRect()
          for (const part of document.querySelectorAll('header :is([data-part=sun], [data-part=moon])')) {
            if (!visible(part)) continue
            const { top, bottom } = part.getBoundingClientRect()
            // 夕陽是完整的圓，下半部在海面後方
            const shown = part.getAttribute('data-part') === 'sun' ? (top + bottom) / 2 : bottom
            if (shown > row.top) found.push('日期列蓋到太陽或月亮')
          }
          return found
        })
        expect(problems).toEqual([])
      })
})
