import type { Page } from '@playwright/test'
import { dietCard, INGREDIENTS } from '../src/data/diet.ts'
import { DAYS } from '../src/data/itinerary.ts'
import { HELP_PHRASES } from '../src/data/helpPhrases.ts'
import { PHRASES } from '../src/data/phrases.ts'

export const TITLE_FONT = 'LXGW WenKai TC'

/** 使用標題字型的所有文字，不重複並依序排列。包含收合、隱藏與尚未開啟的內容。 */
export async function titleCharacters(page: Page): Promise<string> {
  const texts = [
    // 站點、住宿與每日標題隨路線和日期改變
    ...Object.values(DAYS).flatMap((days) => days.flatMap(({ title, stay, driving, stops }) => [title, stay, driving, ...stops])),
    // 全螢幕展示卡的標題
    ...HELP_PHRASES.map(({ title }) => title),
    ...PHRASES.map(({ zh }) => zh),
    dietCard([], 'preference').title,
    dietCard(INGREDIENTS, 'preference').title,
    ...(await page.evaluate(
      (font) =>
        [...document.body.querySelectorAll('*')]
          .filter((el) => getComputedStyle(el).fontFamily.replaceAll('"', '').startsWith(font))
          .flatMap((el) => [...el.childNodes].filter((node) => node.nodeType === Node.TEXT_NODE).map((node) => node.textContent!)),
      TITLE_FONT,
    )),
  ]
  return [...new Set(texts.join('').replace(/\s/g, ''))].toSorted().join('')
}

/** 分別用標題字型與替代字型畫出每個字，畫面相同表示字型裡沒有這個字 */
export const missingGlyphs = (page: Page, characters: string, family = TITLE_FONT) =>
  page.evaluate(
    async ([text, font]) => {
      await document.fonts.load(`700 48px "${font}"`, text)
      const context = new OffscreenCanvas(64, 64).getContext('2d', { willReadFrequently: true })!
      const draw = (char: string, family: string) => {
        context.clearRect(0, 0, 64, 64)
        context.font = `700 48px ${family}`
        context.fillText(char, 6, 48)
        return context.getImageData(0, 0, 64, 64).data.join()
      }
      return [...text].filter((char) => draw(char, `"${font}", serif`) === draw(char, 'serif'))
    },
    [characters, family] as const,
  )
