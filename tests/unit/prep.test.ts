import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { LEVEL_LABELS, OWNER_LABELS, PREP_STAGES, type PrepStatus } from '../../src/data/prep.ts'
import {
  filterPrep,
  isDone,
  prepProgress,
  statusOptions,
  type PrepFilters,
  type PrepProgress,
  type PrepStatuses,
} from '../../src/utils/prep.ts'

const { prep: legacy } = JSON.parse(
  readFileSync(new URL('../fixtures/legacy-expected.json', import.meta.url), 'utf8'),
) as {
  prep: {
    items: { id: string; options: PrepStatus[] }[]
    doneStatuses: Record<string, PrepStatus[]>
    progress: { scenario: string; tripMode: PrepFilters['tripMode']; role: PrepFilters['role']; text: string }[]
    mixedStatuses: Record<string, PrepStatus>
    filterKey: string
    filters: Record<string, string>
    emptyStagesHidden: boolean
  }
}

const ITEMS = PREP_STAGES.flatMap(({ items }) => items)
const setAll = (pick: (options: readonly PrepStatus[], index: number) => PrepStatus): PrepStatuses =>
  Object.fromEntries(ITEMS.map((item, index) => [item.id, pick(statusOptions(item), index)]))
const ids = (filters: PrepFilters, statuses: PrepStatuses) =>
  filterPrep(filters, statuses).flatMap(({ items }) => items.map(({ id }) => id))
const everything: PrepFilters = { tripMode: 'group', experience: 'all', role: 'all', level: 'all', status: 'all' }

describe('FR-009 準備清單', () => {
  test('37 個項目的階段、級別、身分、文字與狀態選項和舊版相同', () => {
    const actual = PREP_STAGES.flatMap(({ title: stage, items }) =>
      items.map((item) => ({
        id: String(item.id),
        stage,
        level: item.level,
        role: item.role,
        multiOnly: item.multiOnly ?? false,
        meta: [LEVEL_LABELS[item.level], item.owner ?? OWNER_LABELS[item.role]],
        title: item.title,
        description: item.description + (item.link ? `${item.link.label}。` : ''),
        options: statusOptions(item),
      })),
    )
    expect(actual).toHaveLength(37)
    expect(actual).toEqual(legacy.items)
  })

  test('全部篩選組合顯示的項目與順序和舊版相同', () => {
    expect(legacy.filterKey).toBe('tripMode/exp/role/level/statusFilter')
    const keys = Object.keys(legacy.filters)
    expect(keys).toHaveLength(2 * 4 * 4 * 7 * 3)
    for (const key of keys) {
      const [tripMode, experience, role, level, status] = key.split('/')
      const filters = { tripMode, experience, role, level, status } as PrepFilters
      expect(ids(filters, legacy.mixedStatuses).join(' '), key).toBe(legacy.filters[key])
    }
  })

  test('沒有可見項目的階段不列出，其餘維持原本順序', () => {
    expect(legacy.emptyStagesHidden).toBe(true)
    expect(filterPrep(everything, {}).map(({ title }) => title)).toEqual(PREP_STAGES.map(({ title }) => title))
    const legal = filterPrep({ ...everything, level: 'legal' }, {})
    expect(legal.map(({ title, items }) => [title, items.length])).toEqual([['2–3 個月前', 1]])
    expect(filterPrep({ ...everything, status: 'done' }, {})).toEqual([])
  })
})

describe('FR-010 準備進度', () => {
  test('每個項目算已處理的狀態和舊版相同', () => {
    const actual = Object.fromEntries(
      ITEMS.map((item) => [item.id, statusOptions(item).filter((status) => isDone(item, status))]),
    )
    expect(actual).toEqual(legacy.doneStatuses)
  })

  test('必要事項不接受「自行略過」，只有條件必要接受「不適用」', () => {
    for (const item of ITEMS) {
      const optional = item.level === 'recommended' || item.level === 'optional'
      expect(isDone(item, '自行略過'), item.title).toBe(optional)
      expect(isDone(item, '不適用'), item.title).toBe(optional || item.level === 'conditional')
    }
  })

  test('各旅行模式與身分的進度數字和舊版相同', () => {
    const scenarios: Record<string, PrepStatuses> = {
      initial: {},
      mixed: setAll((options, index) => options[index % options.length]),
      notApplicable: setAll((options) => (options.includes('不適用') ? '不適用' : options[0])),
    }
    expect(scenarios.mixed).toEqual(legacy.mixedStatuses)
    const text = ({ done, total, notApplicable }: PrepProgress) =>
      `適用必要事項已處理 ${done} / ${total}${notApplicable ? `（含 ${notApplicable} 項確認不適用）` : ''}；非必要事項不影響此進度。`

    expect(legacy.progress).toHaveLength(3 * 2 * 4)
    for (const { scenario, tripMode, role, text: expected } of legacy.progress)
      expect(text(prepProgress({ tripMode, role }, scenarios[scenario])), `${scenario} ${tripMode} ${role}`).toBe(expected)
  })
})
