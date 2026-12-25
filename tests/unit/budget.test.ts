import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import type { RouteMode } from '../../src/data/itinerary.ts'
import type { BudgetField } from '../../src/services/storage.ts'
import {
  calculateBudget,
  estimatedBudget,
  formatNtd,
  withPeople,
  withRoute,
  type BudgetValues,
} from '../../src/utils/budget.ts'

interface LegacyResult {
  fields: BudgetValues
  breakdown: Record<string, string>
  total: string
  perPerson: string
}

const { budget: legacy } = JSON.parse(
  readFileSync(new URL('../fixtures/legacy-expected.json', import.meta.url), 'utf8'),
) as {
  budget: {
    initial: LegacyResult
    combinations: (LegacyResult & { route: RouteMode; people: number })[]
    resets: (LegacyResult & { route: RouteMode })[]
    invalidInputs: (LegacyResult & { id: BudgetField; value: string })[]
  }
}

/** 轉成與舊版畫面相同的格式，細項的順序也要相同 */
function show(values: BudgetValues) {
  const { items, total, perPerson } = calculateBudget(values)
  return {
    breakdown: items.map(({ label, amount }) => [label, formatNtd(amount)]),
    total: formatNtd(total),
    perPerson: formatNtd(perPerson),
  }
}

const shown = ({ breakdown, total, perPerson }: LegacyResult) => ({
  breakdown: Object.entries(breakdown),
  total,
  perPerson,
})

/** 使用者每一欄都改過的狀態 */
const edited: BudgetValues = {
  people: '4',
  rooms: '9',
  airfare: '9500',
  hotelcost: '7000',
  carcost: '1',
  carcover: '2000',
  roads: '1',
  meal: '',
  tickets: '1500',
  personalcover: '0',
  transfer: '2500',
  reserve: '3000',
  shopping: '1',
}

describe('FR-006 預算總額', () => {
  test('初次開啟的估算與舊版相同', () => {
    const values = estimatedBudget('short')
    expect(values).toEqual(legacy.initial.fields)
    expect(show(values)).toEqual(shown(legacy.initial))
  })

  test('12 種人數與路線組合的欄位、細項、總額與每人費用和舊版相同', () => {
    expect(legacy.combinations.map(({ route, people }) => `${route}${people}`)).toEqual(
      ['short', 'full'].flatMap((route) => [1, 2, 3, 4, 5, 6].map((people) => route + people)),
    )
    for (const expected of legacy.combinations) {
      const { route, people } = expected
      const values = withPeople(withRoute(estimatedBudget('short'), route), String(people), route)
      expect(values, `${route} ${people} 人`).toEqual(expected.fields)
      expect(show(values), `${route} ${people} 人`).toEqual(shown(expected))
    }
  })

  test('負數、空白與非數字以 0 計，並與舊版相同', () => {
    for (const expected of legacy.invalidInputs) {
      const { id, value } = expected
      expect(show({ ...estimatedBudget('short'), [id]: value }), `${id}=${value}`).toEqual(shown(expected))
    }
    for (const value of ['', '   ', '-1', 'abc', 'NaN', 'Infinity', '1,000']) {
      const values = Object.fromEntries(Object.keys(edited).map((field) => [field, value])) as BudgetValues
      expect(calculateBudget(values), value).toMatchObject({ total: 0, perPerson: 0 })
    }
  })

  test('人數不是 1 至 6 的整數時以 1 人計，不會出現 NaN', () => {
    for (const people of ['', '0', '-2', '7', '2.5', 'abc'])
      expect(calculateBudget({ ...estimatedBudget('short'), people }), people).toMatchObject({
        total: 49127,
        perPerson: 49127,
      })
  })
})

describe('FR-007 變更人數或路線', () => {
  // 規格表格：人數、房數、租車基本費、A 油資等、B 油資等
  test.each([
    ['1', '1', '8500', '1800', '4500'],
    ['2', '1', '10185', '1800', '6500'],
    ['3', '2', '13185', '1800', '6500'],
    ['4', '2', '16185', '2500', '7000'],
    ['5', '3', '21185', '2500', '8500'],
    ['6', '3', '24185', '2500', '8500'],
  ])('%s 人時只重設規格列出的欄位', (people, rooms, carcost, short, full) => {
    // 變更人數保留購物與其他輸入
    expect(withPeople(edited, people, 'short')).toEqual({ ...edited, people, rooms, carcost, roads: short })
    expect(withPeople(edited, people, 'full')).toEqual({ ...edited, people, rooms, carcost, roads: full })
    // 變更路線另重設每人購物
    const group = { ...edited, people }
    expect(withRoute(group, 'short')).toEqual({ ...group, rooms, carcost, roads: short, shopping: '10000' })
    expect(withRoute(group, 'full')).toEqual({ ...group, rooms, carcost, roads: full, shopping: '11000' })
  })
})

describe('FR-008 恢復估算值', () => {
  test('A 為 49,127，與舊版相同', () => {
    const [expected] = legacy.resets
    expect(estimatedBudget('short')).toEqual(expected.fields)
    expect(show(estimatedBudget('short')).total).toBe('NT$49,127')
  })

  test('B 為 52,827：購物改為 11,000，其餘與舊版相同', () => {
    const expected = legacy.resets[1]
    expect(expected.fields.shopping).toBe('10000')
    expect(estimatedBudget('full')).toEqual({ ...expected.fields, shopping: '11000' })
    expect(show(estimatedBudget('full'))).toMatchObject({ total: 'NT$52,827', perPerson: 'NT$52,827' })
  })
})
