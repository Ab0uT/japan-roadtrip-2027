import { CHAPTERS, type ChapterId } from '../../data/chapters.ts'
import { HELP_PHRASES } from '../../data/helpPhrases.ts'
import type { SearchEntry } from '../../utils/search.ts'

export interface PageEntry extends SearchEntry {
  chapter: ChapterId
  element: Element
  /** 需由章節顯示的項目，見 `showHiddenContent` */
  item?: number
}

/** 每個符合的區塊各為一筆；`data-search="item"` 整塊視為一筆，`data-search="off"` 不列入 */
const BLOCKS = 'p, li, tr, summary, h3, [data-search="item"]'

function contentOf(element: Element) {
  if (!element.querySelector('select')) return element
  const copy = element.cloneNode(true) as Element
  copy.querySelectorAll('select').forEach((select) => select.remove())
  return copy
}

/** 求助卡一次只顯示一種情境，因此從資料列出全部 */
function situationEntries(): PageEntry[] {
  const element = document.getElementById('help-card')
  if (!element) return []
  const { title } = CHAPTERS.find(({ id }) => id === 'help')!
  return HELP_PHRASES.map(({ title: name, ja, en, romaji }, item) => ({
    chapter: 'help',
    title,
    text: [name, ja, en, romaji].join(' · '),
    element,
    item,
  }))
}

/** 從目前頁面收集全部章節的文字，包含收合與被篩選的內容。 */
export function collectEntries(): PageEntry[] {
  const blocks = CHAPTERS.flatMap(({ id: chapter, title }) => {
    const section = document.getElementById(chapter)
    if (!section) return []

    const found = [...section.querySelectorAll(BLOCKS)]
      .filter((element) => !element.closest('[data-search="off"]') && !element.parentElement?.closest('[data-search="item"]'))
      .map((element): PageEntry => {
        const item = element.getAttribute('data-item')
        return {
          chapter,
          title,
          text: contentOf(element).textContent.trim(),
          element,
          item: item === null ? undefined : Number(item),
        }
      })
      .filter(({ text }) => text)

    return [{ chapter, title, text: title, isChapter: true, element: section }, ...found]
  })
  return [...blocks, ...situationEntries()]
}

/** 結果的預覽文字，相鄰的表格欄位與標籤之間留空白。 */
export function previewOf({ element, text, item, chapter }: PageEntry): string {
  if (chapter === 'help' && item !== undefined) return text
  const walker = document.createTreeWalker(contentOf(element), NodeFilter.SHOW_TEXT)
  const parts: string[] = []
  while (walker.nextNode()) parts.push(walker.currentNode.textContent!.trim())
  return parts.filter(Boolean).join(' ')
}
