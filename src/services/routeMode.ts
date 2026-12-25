import { useSyncExternalStore } from 'react'
import { ROUTE_MODES, type RouteMode } from '../data/itinerary.ts'
import { readChoice, writeText } from './storage.ts'

const listeners = new Set<() => void>()
let current: RouteMode = readChoice('routeMode', ROUTE_MODES, 'short')

export function setRouteMode(mode: RouteMode) {
  current = mode
  writeText('routeMode', mode)
  listeners.forEach((listener) => listener())
}

export function getRouteMode() {
  return current
}

export function onRouteChange(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** 目前選擇的路線，所有使用的地方會一起更新。 */
export function useRouteMode() {
  return useSyncExternalStore(onRouteChange, getRouteMode)
}
