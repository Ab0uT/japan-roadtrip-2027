import {
  LEVEL_STATUSES,
  PREP_STAGES,
  type PrepItem,
  type PrepLevel,
  type PrepRole,
  type PrepStage,
  type PrepStatus,
} from '../data/prep.ts'

export interface PrepFilters {
  tripMode: 'solo' | 'group'
  /** 旅遊經驗：完整指南、海外旅遊、日本旅遊、日本自駕 */
  experience: 'all' | 'travel' | 'japan' | 'drive'
  role: PrepRole
  /** `required` 為法規、本團與條件必要 */
  level: 'all' | 'required' | PrepLevel
  status: 'all' | 'pending' | 'done'
}

/** 各項目目前的狀態，以項目編號對應；沒有的項目視為預設狀態 */
export type PrepStatuses = Readonly<Record<number, PrepStatus | undefined>>

export interface PrepProgress {
  /** 已處理的適用必要事項，包含確認不適用的項目 */
  done: number
  total: number
  /** 確認不適用的條件必要事項 */
  notApplicable: number
}

const COMPLETE: readonly PrepStatus[] = ['已完成', '已具備', '已有替代方案']

export function statusOptions({ level, noNotApplicable }: PrepItem): readonly PrepStatus[] {
  const options = LEVEL_STATUSES[level]
  return noNotApplicable ? options.filter((status) => status !== '不適用') : options
}

function statusOf(item: PrepItem, statuses: PrepStatuses): PrepStatus {
  return statuses[item.id] ?? statusOptions(item)[0]
}

function isRequired({ level }: PrepItem): boolean {
  return level === 'legal' || level === 'group' || level === 'conditional'
}

/** 「不適用」可用於條件必要與非必要事項；「自行略過」只能用於非必要事項 */
export function isDone(item: PrepItem, status: PrepStatus): boolean {
  if (COMPLETE.includes(status)) return true
  if (status === '不適用') return item.level === 'conditional' || !isRequired(item)
  return status === '自行略過' && !isRequired(item)
}

function isApplicable(item: PrepItem, { tripMode, role }: Pick<PrepFilters, 'tripMode' | 'role'>): boolean {
  if (tripMode === 'solo' && item.multiOnly) return false
  return role === 'all' || item.role === 'all' || item.role === role
}

function matchesLevel(item: PrepItem, level: PrepFilters['level']): boolean {
  return level === 'all' || (level === 'required' ? isRequired(item) : item.level === level)
}

/** 有經驗者預設只看必要事項，指定必要性後則全部顯示 */
function matchesExperience(item: PrepItem, { experience, level }: PrepFilters): boolean {
  if (experience === 'all' || level !== 'all' || isRequired(item)) return true
  return experience === 'travel' && item.level === 'recommended'
}

/** 符合篩選的項目，沒有項目的階段不列出 */
export function filterPrep(filters: PrepFilters, statuses: PrepStatuses): PrepStage[] {
  return PREP_STAGES.map(({ title, items }) => ({
    title,
    items: items.filter(
      (item) =>
        isApplicable(item, filters) &&
        matchesLevel(item, filters.level) &&
        matchesExperience(item, filters) &&
        (filters.status === 'all' || isDone(item, statusOf(item, statuses)) === (filters.status === 'done')),
    ),
  })).filter(({ items }) => items.length > 0)
}

/** 適用必要事項的進度，不受經驗、必要性與狀態篩選影響 */
export function prepProgress(filters: Pick<PrepFilters, 'tripMode' | 'role'>, statuses: PrepStatuses): PrepProgress {
  const required = PREP_STAGES.flatMap(({ items }) => items).filter(
    (item) => isRequired(item) && isApplicable(item, filters),
  )
  return {
    done: required.filter((item) => isDone(item, statusOf(item, statuses))).length,
    total: required.length,
    notApplicable: required.filter((item) => item.level === 'conditional' && statusOf(item, statuses) === '不適用').length,
  }
}
