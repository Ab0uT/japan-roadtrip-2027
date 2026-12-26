import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { searchEntries, type SearchEntry } from '../../src/utils/search.ts'

const { search: legacy } = JSON.parse(readFileSync(new URL('../fixtures/legacy-expected.json', import.meta.url), 'utf8')) as {
  search: { query: string; count: number; results: { title: string; text: string | null }[] }[]
}

const FUEL: SearchEntry = { title: '加油站・休息站', text: '加油站・休息站', isChapter: true }
const PUMP: SearchEntry = { title: '加油站・休息站', text: '最後一次滿油' }
const ESIM: SearchEntry = { title: 'eSIM 與通訊備援', text: 'Android 與 iOS 的設定' }
const PARKING: SearchEntry = { title: '交通', text: '出雲大社  停車場 １１９' }
const TIP: SearchEntry = { title: '交通', text: '找加油站補油' }
const ENTRIES = [PARKING, TIP, PUMP, FUEL, ESIM]
const find = (query: string) => searchEntries(ENTRIES, query)

describe('FR-004 搜尋計算', () => {
  test('不分全半形、大小寫與多餘空白', () => {
    for (const query of ['119', '１１９', ' 119 ']) expect(find(query), query).toEqual([PARKING])
    for (const query of ['esim', 'ESIM', 'ｅＳＩＭ']) expect(find(query), query).toEqual([ESIM])
  })

  test('多個詞須同時符合，可分別在標題與內容', () => {
    expect(find('出雲　停車')).toEqual([PARKING])
    expect(find('交通 補油')).toEqual([TIP])
    expect(find('出雲 補油')).toEqual([])
  })

  test('舊版的同義詞有效', () => {
    for (const query of ['網卡', '網路卡', '安卓', '蘋果']) expect(find(query), query).toEqual([ESIM])
    expect(find('加油站')).toHaveLength(3)
    expect(searchEntries([{ title: '緊急求助', text: '撥打電話' }], 'SOS')).toHaveLength(1)
  })

  test('章節排最前，其次是內容與標題都符合，同分維持原順序', () => {
    expect(find('加油站')).toEqual([FUEL, TIP, PUMP])
    expect(find('交通')).toEqual([PARKING, TIP])
  })

  test('空白輸入與無結果', () => {
    for (const query of ['', '   ', '　', '查無此內容xyz']) expect(find(query), query).toEqual([])
  })

  test('以舊版的搜尋結果為資料，筆數不超過 30 的查詢都找到相同內容', () => {
    const key = ({ title, text }: SearchEntry) => `${title}｜${text}`
    const entries = new Map<string, SearchEntry>()
    for (const { title, text } of legacy.flatMap(({ results }) => results)) {
      const entry = { title, text: text ?? title, isChapter: text === null }
      entries.set(key(entry), entry)
    }
    const complete = legacy.filter(({ count }) => count > 0 && count <= 30)
    expect(complete.map(({ query }) => query)).toEqual(expect.arrayContaining(['119', '牛肉', 'eSIM', '出雲 停車', '安卓', '救護車']))
    for (const { query, results } of complete) {
      const expected = results.map(({ title, text }) => key({ title, text: text ?? title }))
      expect(searchEntries([...entries.values()], query).map(key).toSorted(), query).toEqual([...new Set(expected)].toSorted())
    }
  })
})
