import styles from './TextField.module.css'

interface TextFieldProps {
  label: string
  /** 畫面上已有說明文字時，只保留報讀名稱 */
  hideLabel?: boolean
  type?: 'text' | 'tel' | 'search' | 'number'
  /** 只用於數字欄位 */
  min?: number
  max?: number
  step?: number
  placeholder?: string
  value: string
  onChange: (value: string) => void
  /** 輸入內容的說明或搜尋結果，改變時會報讀 */
  hint?: string
}

export function TextField({ label, hideLabel, type = 'text', min, max, step, placeholder, value, onChange, hint }: TextFieldProps) {
  return (
    <div>
      <label className={styles.field}>
        {!hideLabel && <span className={styles.label}>{label}</span>}
        <input
          className={styles.input}
          type={type}
          min={min}
          max={max}
          step={step}
          aria-label={hideLabel ? label : undefined}
          placeholder={placeholder}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      </label>
      <div role="status" className={styles.hint}>
        {hint}
      </div>
    </div>
  )
}
