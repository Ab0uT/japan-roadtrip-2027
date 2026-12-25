import { ButtonLink } from '../Button/Button.tsx'
import styles from './LinkRow.module.css'

/** 一排按鈕外觀的連結，用於前往其他章節或段落。 */
export function LinkRow({ links }: { links: readonly (readonly [href: string, label: string])[] }) {
  return (
    <div className={styles.row}>
      {links.map(([href, label]) => (
        <ButtonLink key={href} variant="outline" href={href}>
          {label}
        </ButtonLink>
      ))}
    </div>
  )
}
