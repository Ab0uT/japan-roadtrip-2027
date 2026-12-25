import { useId } from 'react'
import styles from './ChoiceGroup.module.css'

interface Choice<T extends string> {
  value: T
  label: string
  /** 第二行小字，例如星期 */
  note?: string
}

interface ChoiceGroupProps<T extends string> {
  /** 整組的報讀名稱 */
  label: string
  choices: readonly Choice<T>[]
  value: T
  onChange: (value: T) => void
  /** segment：路線切換；day：卡片上的日期列；day-scene：插畫上的日期列 */
  variant?: 'segment' | 'day' | 'day-scene'
}

/** 膠囊外觀的單選。使用原生單選鈕，方向鍵切換與報讀由瀏覽器處理。 */
export function ChoiceGroup<T extends string>({
  label,
  choices,
  value,
  onChange,
  variant = 'segment',
}: ChoiceGroupProps<T>) {
  const name = useId()

  return (
    <div role="radiogroup" aria-label={label} className={`${styles.group} ${styles[variant]}`}>
      {choices.map((choice) => (
        <label key={choice.value} className={styles.choice}>
          <input
            type="radio"
            name={name}
            value={choice.value}
            checked={choice.value === value}
            onChange={() => onChange(choice.value)}
          />
          <span className={styles.face}>
            {choice.label}
            {choice.note && <small>{choice.note}</small>}
          </span>
        </label>
      ))}
    </div>
  )
}
