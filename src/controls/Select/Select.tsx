import styles from './Select.module.css'

interface Option<T extends string> {
  value: T
  label: string
}

interface SelectProps<T extends string> {
  label: string
  /** 畫面上已有說明文字時，只保留報讀名稱 */
  hideLabel?: boolean
  options: readonly Option<T>[]
  value: T
  onChange: (value: T) => void
  /** 以強調色顯示，例如已處理的項目 */
  emphasis?: boolean
}

export function Select<T extends string>({ label, hideLabel, options, value, onChange, emphasis }: SelectProps<T>) {
  return (
    <label className={styles.field}>
      {!hideLabel && <span className={styles.label}>{label}</span>}
      <select
        className={emphasis ? `${styles.select} ${styles.emphasis}` : styles.select}
        aria-label={hideLabel ? label : undefined}
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}
