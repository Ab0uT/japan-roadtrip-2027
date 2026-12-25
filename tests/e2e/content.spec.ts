import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'

const legacy = readFileSync(join(import.meta.dirname, '../fixtures/legacy-v5.2.html'), 'utf8')

/** 已搬移的章節，逐字與舊版比對 */
const MIGRATED = ['overview', 'days', 'shrines', 'shopping-area', 'insurance', 'road', 'fuel', 'machines', 'chairing', 'gourmet']

for (const id of MIGRATED)
  test(`content:${id} 文字、表格與連結和舊版相同`, async ({ page }) => {
    await page.goto('./')
    const [before, after] = await page.evaluate(
      ([html, chapter]) => {
        const read = (root: Document) => {
          const section = root.getElementById(chapter)!
          const text = (el: Element) => el.textContent.replace(/\s+/g, '')
          return {
            text: text(section),
            headings: [...section.querySelectorAll('h2, h3, summary')].map(text),
            tables: [...section.querySelectorAll('table')].map((table) =>
              [...table.rows].map((row) => [...row.cells].map(text)),
            ),
            // 網址中的空白可寫成 + 或 %20，意義相同
            links: [...section.querySelectorAll('a')].map((a) => [text(a), a.getAttribute('href')!.replaceAll('+', '%20')]),
          }
        }
        return [read(new DOMParser().parseFromString(html, 'text/html')), read(document)]
      },
      [legacy, id],
    )
    expect(before.text.length).toBeGreaterThan(100)
    expect(after).toEqual(before)
  })

test('content:header 舊版頁首的文字都保留', async ({ page }) => {
  await page.goto('./')
  const missing = await page.evaluate((html) => {
    const header = new DOMParser().parseFromString(html, 'text/html').querySelector('header')!
    const squash = (value: string) => value.replace(/\s+/g, '')
    const now = squash(document.querySelector('main')!.textContent)
    return [...header.querySelectorAll('.eyebrow, h1, p, span')].map((el) => squash(el.textContent)).filter((text) => !now.includes(text))
  }, legacy)
  expect(missing).toEqual([])
})

for (const [width, large] of [
  [320, '0'],
  [320, '1'],
  [390, '0'],
  [768, '0'],
  [1024, '1'],
  [1440, '0'],
] as const)
  test(`content:layout ${width}px${large === '1' ? '、大字' : ''}：表格不需左右捲動，連結容易點選`, async ({ page }) => {
    await page.addInitScript((value) => localStorage.setItem('sanin27-large', value), large)
    await page.setViewportSize({ width, height: 900 })
    await page.goto('./')
    const problems = await page.evaluate(() => {
      const found: string[] = []
      document.querySelectorAll('details').forEach((details) => (details.open = true))
      for (const table of document.querySelectorAll('main table')) {
        const box = table.parentElement!
        if (box.scrollWidth > box.clientWidth) found.push(`需要左右捲動：${table.getAttribute('aria-label')}`)
      }
      for (const link of document.querySelectorAll('main table a')) {
        const { height } = link.getBoundingClientRect()
        if (height < 40) found.push(`連結高度 ${height}：${link.textContent}`)
      }
      return found
    })
    expect(problems).toEqual([])
  })
