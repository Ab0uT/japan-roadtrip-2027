import type { ReactNode } from 'react'
import styles from './Tag.module.css'

/** 短標籤，例如準備事項的必要性。 */
export function Tag({ children }: { children: ReactNode }) {
  return <span className={styles.tag}>{children}</span>
}
