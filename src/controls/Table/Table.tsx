import type { ReactNode } from 'react'
import styles from './Table.module.css'

interface TableProps {
  /** 表格的報讀名稱 */
  label: string
  columns: readonly string[]
  /** 每列的第一格是該列標題 */
  rows: readonly (readonly ReactNode[])[]
  /** 總計列 */
  total?: readonly ReactNode[]
  /** 靠右對齊的數字欄，從 0 起算 */
  numeric?: readonly number[]
}

export function Table({ label, columns, rows, total, numeric = [] }: TableProps) {
  const align = (index: number) => (numeric.includes(index) ? styles.numeric : undefined)
  const row = (cells: readonly ReactNode[], key?: number) => (
    <tr key={key}>
      {cells.map((cell, index) =>
        index === 0 ? (
          <th key={index} scope="row" className={align(index)}>
            {cell}
          </th>
        ) : (
          <td key={index} className={align(index)}>
            {cell}
          </td>
        ),
      )}
    </tr>
  )

  return (
    <div className={styles.scroll}>
      <table className={styles.table} aria-label={label}>
        <thead>
          <tr>
            {columns.map((column, index) => (
              <th key={index} scope="col" className={align(index)}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{rows.map((cells, index) => row(cells, index))}</tbody>
        {total && <tfoot>{row(total)}</tfoot>}
      </table>
    </div>
  )
}
