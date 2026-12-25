import { useSyncExternalStore } from 'react'
import { readChoice, readFlag, writeFlag, writeText } from '../../../services/storage.ts'

const THEMES = ['auto', 'dark', 'light'] as const
export type Theme = (typeof THEMES)[number]

interface Settings {
  theme: Theme
  large: boolean
}

const systemDark = window.matchMedia('(prefers-color-scheme: dark)')
const listeners = new Set<() => void>()

let settings: Settings = {
  theme: readChoice('theme', THEMES, 'auto'),
  large: readFlag('large'),
}

/** 把設定套用到根元素；自動模式依裝置設定決定深淺色。 */
export function applySettings() {
  const root = document.documentElement
  const dark = settings.theme === 'dark' || (settings.theme === 'auto' && systemDark.matches)
  root.dataset.theme = dark ? 'dark' : 'light'
  root.toggleAttribute('data-large', settings.large)

  // 手機瀏覽器的網址列顏色跟著頁首
  const sky = getComputedStyle(root).getPropertyValue('--scene-sky').trim()
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', sky)
}

systemDark.addEventListener('change', applySettings)

function update(next: Settings) {
  settings = next
  applySettings()
  listeners.forEach((listener) => listener())
}

/** 依舊版順序切換：自動 → 深色 → 淺色。 */
export function nextTheme() {
  const theme = THEMES[(THEMES.indexOf(settings.theme) + 1) % THEMES.length]
  writeText('theme', theme)
  update({ ...settings, theme })
}

export function toggleLarge() {
  const large = !settings.large
  writeFlag('large', large)
  update({ ...settings, large })
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useSettings() {
  return useSyncExternalStore(subscribe, () => settings)
}
