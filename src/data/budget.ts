import type { RouteMode } from './itinerary.ts'

export const TRIP_DAYS = 5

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
