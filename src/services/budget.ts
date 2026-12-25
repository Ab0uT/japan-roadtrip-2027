import { useSyncExternalStore } from 'react'
import { calculateBudget, estimatedBudget, PEOPLE, withPeople, withRoute, type BudgetValues } from '../utils/budget.ts'
import { getRouteMode, onRouteChange } from './routeMode.ts'
import { readChoice, readNumberText, writeText, type BudgetField } from './storage.ts'

const listeners = new Set<() => void>()

function load(): BudgetValues {
  const route = getRouteMode()
  const defaults = withPeople(estimatedBudget(route), readChoice('v5-budget-people', PEOPLE, '1'), route)
  const fields = Object.keys(defaults) as BudgetField[]
  return Object.fromEntries(
    fields.map((field) => [
      field,
      field === 'people' ? defaults.people : readNumberText(`v5-budget-${field}`, defaults[field]),
    ]),
  ) as BudgetValues
}

let current = { values: load(), saved: true }

function update(values: BudgetValues) {
  const results = Object.entries(values).map(([field, value]) => writeText(`v5-budget-${field as BudgetField}`, value))
  current = { values, saved: results.every(Boolean) }
  listeners.forEach((listener) => listener())
}

// 在任何地方切換路線，都要重設隨路線改變的欄位
onRouteChange(() => update(withRoute(current.values, getRouteMode())))

export function setBudgetField(field: BudgetField, value: string) {
  update(field === 'people' ? withPeople(current.values, value, getRouteMode()) : { ...current.values, [field]: value })
}

export function resetBudget() {
  update(estimatedBudget(getRouteMode()))
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** 目前的預算。`saved` 為 false 表示瀏覽器無法儲存 */
export function useBudget() {
  const { values, saved } = useSyncExternalStore(subscribe, () => current)
  return { values, saved, ...calculateBudget(values) }
}
