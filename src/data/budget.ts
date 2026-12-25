import type { BudgetField } from '../services/storage.ts'
import type { RouteMode } from './itinerary.ts'

export const TRIP_DAYS = 5

/** 可調整的欄位，人數另以選單選擇。`max` 與 `step` 只影響輸入框的增減按鈕 */
export const BUDGET_INPUTS: readonly {
  field: Exclude<BudgetField, 'people'>
  label: string
  min?: number
  max?: number
  step: number
}[] = [
  { field: 'rooms', label: '房間數', min: 1, max: 6, step: 1 },
  { field: 'airfare', label: '機票＋行李／人', max: 100000, step: 500 },
  { field: 'hotelcost', label: '四晚每房合計', max: 150000, step: 500 },
  { field: 'carcost', label: '租車基本費（全團）', max: 150000, step: 500 },
  { field: 'carcover', label: '租車補償（全團）', max: 50000, step: 100 },
  { field: 'roads', label: '油資＋ETC＋停車（全團）', max: 50000, step: 500 },
  { field: 'meal', label: '餐飲／人／日', max: 10000, step: 100 },
  { field: 'tickets', label: '景點＋網路／人', max: 30000, step: 100 },
  { field: 'personalcover', label: '個人保險／人', max: 30000, step: 100 },
  { field: 'transfer', label: '台灣接送（全團）', max: 50000, step: 500 },
  { field: 'reserve', label: '備用金／人', max: 50000, step: 500 },
  { field: 'shopping', label: '個人購物／人', step: 1000 },
]

/** 不隨人數與路線改變的估算值（新台幣） */
export const FIXED_ESTIMATES = {
  airfare: '8962',
  hotelcost: '6450',
  carcover: '1815',
  meal: '800',
  tickets: '1000',
  personalcover: '1100',
  transfer: '3000',
  reserve: '2500',
}

/** 每人購物，隨路線改變 */
export const SHOPPING_ESTIMATES: Record<RouteMode, string> = { short: '10000', full: '11000' }

/** 隨人數改變的估算值，第一筆為 1 人。roads：油資＋ETC＋停車 */
export const GROUP_ESTIMATES: readonly { rooms: string; carcost: string; roads: Record<RouteMode, string> }[] = [
  { rooms: '1', carcost: '8500', roads: { short: '1800', full: '4500' } },
  { rooms: '1', carcost: '10185', roads: { short: '1800', full: '6500' } },
  { rooms: '2', carcost: '13185', roads: { short: '1800', full: '6500' } },
  { rooms: '2', carcost: '16185', roads: { short: '2500', full: '7000' } },
  { rooms: '3', carcost: '21185', roads: { short: '2500', full: '8500' } },
  { rooms: '3', carcost: '24185', roads: { short: '2500', full: '8500' } },
]
