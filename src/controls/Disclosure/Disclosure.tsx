import type { ReactNode } from 'react'
import styles from './Disclosure.module.css'

interface DisclosureProps {
  summary: string
  /** 改變時展開或收合；其餘時間由使用者自行操作。省略時預設收合 */
  open?: boolean
  children: ReactNode
}

/** 可收合的內容。 */
export function Disclosure({ summary, open, children }: DisclosureProps) {
  return (
    <details open={open} className={styles.details}>
      <summary className={styles.summary}>{summary}</summary>
      {children}
    </details>
  )
}
