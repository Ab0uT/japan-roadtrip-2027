import { ButtonLink } from '../Button/Button.tsx'
import styles from './LinkRow.module.css'

/** 一排按鈕外觀的連結。站內連結與撥號直接前往，外部網站在新分頁開啟。 */
export function LinkRow({ links }: { links: readonly (readonly [href: string, label: string])[] }) {
  return (
    <div className={styles.row}>
      {links.map(([href, label]) => (
        <ButtonLink
          key={label}
          variant="outline"
          href={href}
          {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {label}
        </ButtonLink>
      ))}
    </div>
  )
}
