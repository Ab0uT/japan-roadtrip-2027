import { useEffect, useEffectEvent } from 'react'
import styles from './Toast.module.css'

export interface ToastMessage {
  text: string
}

interface ToastProps {
  /** 每次顯示都傳入新的物件，相同文字才會重新計時 */
  message: ToastMessage | null
  onClose: () => void
}

const VISIBLE_MS = 3000

/** 短暫顯示的操作結果，例如「已複製」。報讀區域固定存在，內容改變時才會被讀出。 */
export function Toast({ message, onClose }: ToastProps) {
  const close = useEffectEvent(onClose)

  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => close(), VISIBLE_MS)
    return () => clearTimeout(timer)
  }, [message])

  return (
    <div role="status" className={styles.region}>
      {message && <div className={styles.toast}>{message.text}</div>}
    </div>
  )
}
