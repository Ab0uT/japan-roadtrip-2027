import type { ReactNode } from 'react'
import styles from './Notice.module.css'

interface NoticeProps {
  /** danger：與人身安全有關的提醒 */
  tone?: 'info' | 'danger'
  children: ReactNode
}

/** 內文中固定顯示的提醒。 */
export function Notice({ tone = 'info', children }: NoticeProps) {
  return <div className={`${styles.notice} ${styles[tone]}`}>{children}</div>
}
