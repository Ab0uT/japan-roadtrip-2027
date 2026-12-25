import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'

const legacy = readFileSync(join(import.meta.dirname, '../fixtures/legacy-v5.2.html'), 'utf8')

/** 已搬移的章節，逐字與舊版比對 */
const MIGRATED = ['overview', 'days']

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
            links: [...section.querySelectorAll('a')].map((a) => [text(a), a.getAttribute('href')]),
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
