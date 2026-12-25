import type { ComponentProps, ReactNode } from 'react'
import styles from './Button.module.css'

interface Look {
  /** primary：主要動作；outline：次要動作；sos：緊急求助 */
  variant?: 'primary' | 'outline' | 'sos'
  /** 撐滿可用寬度 */
  block?: boolean
}

function lookClass({ variant = 'primary', block }: Look) {
  return [styles.button, styles[variant], block && styles.block].filter(Boolean).join(' ')
}

export function Button({ variant, block, ...props }: Look & Omit<ComponentProps<'button'>, 'className'>) {
  return <button type="button" {...props} className={lookClass({ variant, block })} />
}

/** 外觀與按鈕相同的連結，用於導航與撥號。 */
export function ButtonLink({ variant, block, ...props }: Look & Omit<ComponentProps<'a'>, 'className'> & { href: string }) {
  return <a {...props} className={lookClass({ variant, block })} />
}

interface IconButtonProps extends Omit<ComponentProps<'button'>, 'className' | 'aria-label' | 'children'> {
  /** 只有圖示，必須提供報讀名稱 */
  label: string
  children: ReactNode
}

export function IconButton({ label, ...props }: IconButtonProps) {
  return <button type="button" {...props} aria-label={label} className={`${styles.button} ${styles.icon}`} />
}
