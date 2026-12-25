import styles from './ProgressBar.module.css'

interface ProgressBarProps {
  label: string
  value: number
  max: number
  /** 右側顯示的文字，例如「已處理 2 / 19」 */
  text: string
}

export function ProgressBar({ label, value, max, text }: ProgressBarProps) {
  return (
    <div>
      <div className={styles.caption}>
        <span>{label}</span>
        <span>{text}</span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={text}
        className={styles.track}
      >
        <div className={styles.fill} style={{ width: `${max > 0 ? (value / max) * 100 : 0}%` }} />
      </div>
    </div>
  )
}
