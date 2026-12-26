import { useSyncExternalStore } from 'react'

const listeners = new Set<() => void>()
let current = 0

/** 選定的日期，從 0 起算；頁首與路線地圖一起更新，不儲存。 */
export function setSelectedDay(index: number) {
  current = index
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useSelectedDay() {
  return useSyncExternalStore(subscribe, () => current)
}
