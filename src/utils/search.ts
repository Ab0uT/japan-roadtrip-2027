import { normalizeText } from './text.ts'

export interface SearchEntry {
  /** 所屬章節的標題，也列入比對 */
  title: string
  text: string
  /** 章節本身，標題符合時排在最前面 */
  isChapter?: boolean
}

/** 整個詞相符時，改用站內文字使用的說法 */
const SYNONYMS = new Map([
  ['sos', '緊急'],
  ['加油站', '加油'],
  ['網卡', 'esim'],
  ['網路卡', 'esim'],
  ['安卓', 'android'],
  ['蘋果', 'ios'],
])

/** 符合全部搜尋詞的內容，最相關的在前；空白輸入沒有結果。 */
export function searchEntries<T extends SearchEntry>(entries: readonly T[], input: string): T[] {
  const query = normalizeText(input)
  if (!query) return []
  const terms = query.split(' ').map((term) => SYNONYMS.get(term) ?? term)

  return entries
    .map((entry) => ({ entry, title: normalizeText(entry.title), text: normalizeText(entry.text) }))
    .filter(({ title, text }) => terms.every((term) => `${text} ${title}`.includes(term)))
    .map(({ entry, title, text }) => {
      const inTitle = title.includes(query)
      return { entry, score: (inTitle && entry.isChapter ? 100 : 0) + (text.includes(query) ? 20 : 0) + (inTitle ? 10 : 0) }
    })
    .toSorted((a, b) => b.score - a.score)
    .map(({ entry }) => entry)
}
