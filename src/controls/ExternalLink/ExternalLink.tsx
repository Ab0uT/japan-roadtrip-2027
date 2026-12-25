import type { ReactNode } from 'react'
import { placeUrl } from '../../utils/googleMaps.ts'
import styles from './ExternalLink.module.css'

/** 在新分頁開啟的外部連結。 */
export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={styles.link}>
      {children}
    </a>
  )
}

interface MapLinkProps {
  name: string
  /** 地圖搜尋文字，省略時為名稱加上「日本」 */
  query?: string
  /** 省略時顯示「地圖／評論 ↗」 */
  children?: ReactNode
}

export function MapLink({ name, query = `${name} 日本`, children = '地圖／評論 ↗' }: MapLinkProps) {
  return <ExternalLink href={placeUrl(query)}>{children}</ExternalLink>
}
