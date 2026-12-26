/**
 * 產生標題字型：從完整字型取出標題用到的字。修改標題後，若測試 title-font 指出缺字，依序執行：
 *
 *   npm install --prefix <暫存資料夾> --ignore-scripts subset-font@2.10.0
 *   npm run build
 *   node tools/title-font.ts <暫存資料夾>
 *
 * 精簡工具只在產生時使用，不列入專案的依賴。
 */
import { readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'
import { chromium } from '@playwright/test'
import { preview } from 'vite'
import { missingGlyphs, TITLE_FONT, titleCharacters } from './titleText.ts'

type Subset = (font: Buffer, text: string, options: { targetFormat: 'woff2' }) => Promise<Buffer>

const [folder] = process.argv.slice(2)
if (!folder) throw new Error('請指定安裝 subset-font 的暫存資料夾')
const subset = createRequire(join(resolve(folder), 'package.json'))('subset-font') as Subset

const root = join(import.meta.dirname, '..')
const output = join(root, 'src/views/shares/theme/fonts')
const source = join(root, 'node_modules/@fontsource/lxgw-wenkai-tc')
/** 收錄多數漢字的檔案；日文與全形標點在其他分檔 */
const MAIN = 'chinese-traditional'

/** 套件依字元範圍分成多個檔案，例如 `"[27]": "U+99c5,U+9a30-9a31"` */
const ranges = Object.entries(JSON.parse(readFileSync(join(source, 'unicode.json'), 'utf8')) as Record<string, string>)
  .filter(([name]) => name.startsWith('['))
  .map(([name, list]) => ({
    name: name.slice(1, -1),
    parts: list.split(',').map((part) => part.slice(2).split('-').map((hex) => parseInt(hex, 16))),
  }))

/** 依字元所在的檔案分組，優先使用主檔 */
function groupBySource(characters: string, missing: readonly string[]) {
  const groups = new Map([[MAIN, [...characters].filter((char) => !missing.includes(char)).join('')]])
  for (const char of missing) {
    const code = char.codePointAt(0)!
    const range = ranges.find(({ parts }) => parts.some(([first, last = first]) => code >= first && code <= last))
    if (!range) throw new Error(`標題字型沒有這個字：${char}`)
    groups.set(range.name, (groups.get(range.name) ?? '') + char)
  }
  return groups
}

const server = await preview({ root, preview: { port: 4190, strictPort: true } })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  await page.goto(server.resolvedUrls!.local[0])
  await page.locator('main section[id]').nth(21).waitFor({ state: 'attached' })
  const characters = await titleCharacters(page)
  await page.evaluate(
    async ([family, data]) => {
      const font = new FontFace(family, `url(data:font/woff2;base64,${data})`, { weight: '700' })
      document.fonts.add(await font.load())
    },
    [MAIN, readFileSync(join(source, `files/lxgw-wenkai-tc-${MAIN}-700-normal.woff2`)).toString('base64')],
  )
  const missing = await missingGlyphs(page, characters, MAIN)

  for (const file of readdirSync(output)) rmSync(join(output, file))

  let size = 0
  let css = '/* 霞鶩文楷 TC 粗體，只含標題用到的字。由 tools/title-font.ts 產生，不要手動修改 */\n'
  for (const [name, text] of groupBySource(characters, missing)) {
    const file = readFileSync(join(source, `files/lxgw-wenkai-tc-${name}-700-normal.woff2`))
    const font = await subset(file, text, { targetFormat: 'woff2' })
    size += font.length
    writeFileSync(join(output, `title-${name}.woff2`), font)
    const codes = [...text].map((char) => `U+${char.codePointAt(0)!.toString(16)}`)
    css += `
@font-face {
  font-family: '${TITLE_FONT}';
  font-weight: 700;
  font-display: swap;
  src: url('./title-${name}.woff2') format('woff2');
  unicode-range: ${codes.join(', ')};
}
`
  }
  writeFileSync(join(output, 'title.css'), css)
  writeFileSync(join(output, 'title.txt'), `${characters}\n`)
  console.log(`${[...characters].length} 個字，${(size / 1024).toFixed(1)} KB`)
} finally {
  await browser.close()
  await server.close()
}
