/**
 * 本機儲存。鍵值名稱與內容格式沿用舊版 V5.2，改動會讓使用者既有資料遺失。
 * 資料只留在這台裝置的瀏覽器，不傳到外部。
 */
const PREFIX = 'sanin27-'

export type BudgetField =
  | 'people'
  | 'rooms'
  | 'airfare'
  | 'hotelcost'
  | 'carcost'
  | 'carcover'
  | 'roads'
  | 'meal'
  | 'tickets'
  | 'personalcover'
  | 'transfer'
  | 'reserve'
  | 'shopping'

export type LocalField = 'rentPhone' | 'insPhone' | 'contactPhone' | 'currentPlace'

export type StorageKey =
  | 'theme'
  | 'large'
  | 'routeMode'
  | 'tripMode'
  | `v5-budget-${BudgetField}`
  | `prep-${number}`
  | `diet-${number}`
  /** V5.2 沒有這一項，舊版會忽略 */
  | 'dietReason'
  | `local-${LocalField}`

/** 瀏覽器無法儲存時的替代，只保留到關閉頁面為止。 */
const unsaved = new Map<StorageKey, string>()

function read(key: StorageKey): string | null {
  const pending = unsaved.get(key)
  if (pending !== undefined) return pending
  try {
    return localStorage.getItem(PREFIX + key)
  } catch {
    return null
  }
}

/** 回傳是否已存入瀏覽器；`false` 表示關閉頁面後會遺失，畫面應提示使用者。 */
export function writeText(key: StorageKey, value: string): boolean {
  try {
    localStorage.setItem(PREFIX + key, value)
    unsaved.delete(key)
    return true
  } catch {
    unsaved.set(key, value)
    return false
  }
}

export function writeFlag(key: StorageKey, value: boolean): boolean {
  return writeText(key, value ? '1' : '0')
}

export function readText(key: StorageKey, fallback = ''): string {
  return read(key) ?? fallback
}

export function readFlag(key: StorageKey): boolean {
  return read(key) === '1'
}

/** 儲存的值不在選項內時使用預設值。 */
export function readChoice<T extends string>(key: StorageKey, choices: readonly T[], fallback: T): T {
  const value = read(key)
  return choices.find((choice) => choice === value) ?? fallback
}

/** 數字欄位保留原本輸入的文字；空白或不是數字時使用預設值。 */
export function readNumberText(key: StorageKey, fallback: string): string {
  const value = read(key)?.trim()
  return value && Number.isFinite(Number(value)) ? value : fallback
}
