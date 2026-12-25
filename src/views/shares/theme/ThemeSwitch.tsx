import type { ReactNode } from 'react'
import { nextTheme, toggleLarge, useSettings, type Theme } from './theme.ts'
import styles from './ThemeSwitch.module.css'

const THEME_VIEW: Record<Theme, { label: string; icon: ReactNode }> = {
  auto: {
    label: '自動',
    icon: (
      <>
        <circle cx="12" cy="12" r="8" />
        <path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" />
      </>
    ),
  },
  dark: { label: '深色', icon: <path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z" /> },
  light: {
    label: '淺色',
    icon: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5" />
      </>
    ),
  },
}

/** 頁首的大字模式與色彩模式按鈕。 */
export function ThemeSwitch() {
  const { theme, large } = useSettings()
  const { label, icon } = THEME_VIEW[theme]

  return (
    <div className={styles.group}>
      <button type="button" className={styles.button} aria-pressed={large} aria-label="大字模式" onClick={toggleLarge}>
        Aa
      </button>
      <button type="button" className={styles.button} aria-label={`色彩模式：${label}`} title={label} onClick={nextTheme}>
        <svg viewBox="0 0 24 24" className={styles.icon} aria-hidden="true">
          {icon}
        </svg>
      </button>
    </div>
  )
}
