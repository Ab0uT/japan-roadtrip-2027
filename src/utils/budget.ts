import { FIXED_ESTIMATES, GROUP_ESTIMATES, SHOPPING_ESTIMATES, TRIP_DAYS } from '../data/budget.ts'
import type { RouteMode } from '../data/itinerary.ts'
import type { BudgetField } from '../services/storage.ts'

/** 各欄位保留使用者輸入的文字，計算時才轉為數字 */
export type BudgetValues = Record<BudgetField, string>

export interface BudgetResult {
  items: { label: string; amount: number }[]
  total: number
  perPerson: number
}

/** 可選的人數，1 至 6 */
export const PEOPLE = GROUP_ESTIMATES.map((_, index) => String(index + 1))

/** 人數只能是 1 至 6 的整數，其他內容視為 1 人 */
function peopleCount(value: string): number {
  const people = Number(value)
  return GROUP_ESTIMATES[people - 1] ? people : 1
}

/** 負數、空白與非數字以 0 計 */
function toAmount(value: string): number {
  const number = Number(value)
  return Number.isFinite(number) ? Math.max(0, number) : 0
}

function groupValues(people: number, route: RouteMode) {
  const { rooms, carcost, roads } = GROUP_ESTIMATES[people - 1]
  return { people: String(people), rooms, carcost, roads: roads[route] }
}

/** 1 人的估算值，用於初次開啟與「恢復估算值」 */
export function estimatedBudget(route: RouteMode): BudgetValues {
  return { ...FIXED_ESTIMATES, ...groupValues(1, route), shopping: SHOPPING_ESTIMATES[route] }
}

/** 變更人數：重設房數、租車基本費與油資等，其餘保留使用者的輸入 */
export function withPeople(values: BudgetValues, people: string, route: RouteMode): BudgetValues {
  return { ...values, ...groupValues(peopleCount(people), route) }
}

/** 變更路線：與變更人數相同，另重設每人購物 */
export function withRoute(values: BudgetValues, route: RouteMode): BudgetValues {
  return { ...withPeople(values, values.people, route), shopping: SHOPPING_ESTIMATES[route] }
}

export function calculateBudget(values: BudgetValues): BudgetResult {
  const people = peopleCount(values.people)
  const cost = (field: BudgetField) => toAmount(values[field])
  const items = [
    { label: '機票行李', amount: people * cost('airfare') },
    { label: '住宿', amount: cost('rooms') * cost('hotelcost') },
    { label: '租車基本費', amount: cost('carcost') },
    { label: '租車補償', amount: cost('carcover') },
    { label: '油資 ETC 停車', amount: cost('roads') },
    { label: '餐飲', amount: people * TRIP_DAYS * cost('meal') },
    { label: '景點＋網路', amount: people * cost('tickets') },
    { label: '個人保險', amount: people * cost('personalcover') },
    { label: '台灣接送', amount: cost('transfer') },
    { label: '備用金', amount: people * cost('reserve') },
    { label: '個人購物', amount: people * cost('shopping') },
  ]
  const total = items.reduce((sum, item) => sum + item.amount, 0)
  return { items, total, perPerson: total / people }
}

/** 四捨五入到元，例如 NT$49,127 */
export function formatNtd(value: number): string {
  return `NT$${Math.round(value).toLocaleString('zh-TW')}`
}
