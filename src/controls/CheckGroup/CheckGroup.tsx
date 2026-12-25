import styles from './CheckGroup.module.css'

interface CheckGroupProps {
  /** 整組的報讀名稱 */
  label: string
  options: readonly string[]
  /** 與 options 順序相同 */
  checked: readonly boolean[]
  onChange: (index: number, checked: boolean) => void
}

/** 一組可複選的項目。使用原生核取方塊，鍵盤與報讀由瀏覽器處理。 */
export function CheckGroup({ label, options, checked, onChange }: CheckGroupProps) {
  return (
    <div role="group" aria-label={label} className={styles.group}>
      {options.map((option, index) => (
        <label key={option} className={styles.option}>
          <input type="checkbox" checked={checked[index]} onChange={(event) => onChange(index, event.target.checked)} />
          <span>{option}</span>
        </label>
      ))}
    </div>
  )
}
