import styles from './TextField.module.css'

interface TextFieldProps {
  label: string
  type?: 'text' | 'tel'
  placeholder?: string
  value: string
  onChange: (value: string) => void
  /** 輸入內容需要注意時的說明 */
  hint?: string
}

export function TextField({ label, type = 'text', placeholder, value, onChange, hint }: TextFieldProps) {
  return (
    <div>
      <label className={styles.field}>
        <span className={styles.label}>{label}</span>
        <input
          className={styles.input}
          type={type}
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
