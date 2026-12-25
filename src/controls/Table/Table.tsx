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
  /** 欄位多、文字長的表格：窄畫面改為每列一張卡片，欄名顯示在內容前 */
  stack?: boolean
}

export function Table({ label, columns, rows, total, numeric = [], stack }: TableProps) {
  const align = (index: number) => (numeric.includes(index) ? styles.numeric : undefined)
  const row = (cells: readonly ReactNode[], key?: number) => (
    <tr key={key} role="row">
      {cells.map((cell, index) =>
        index === 0 ? (
          <th key={index} scope="row" role="rowheader" data-column={columns[index]} className={align(index)}>
            {cell}
          </th>
        ) : (
          <td key={index} role="cell" data-column={columns[index]} className={align(index)}>
            {cell}
          </td>
        ),
      )}
    </tr>
  )

  return (
    <div className={styles.scroll}>
      {/* 卡片排列會改變顯示方式，明確標示角色才能維持表格的報讀 */}
      <table role="table" className={stack ? `${styles.table} ${styles.stack}` : styles.table} aria-label={label}>
        <thead role="rowgroup">
          <tr role="row">
            {columns.map((column, index) => (
              <th key={index} scope="col" role="columnheader" className={align(index)}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">{rows.map((cells, index) => row(cells, index))}</tbody>
        {total && <tfoot role="rowgroup">{row(total)}</tfoot>}
      </table>
    </div>
  )
}
