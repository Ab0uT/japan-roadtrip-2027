import type { ReactNode } from 'react'
import { ButtonLink } from '../../controls/Button/Button.tsx'
import { HeroScene } from '../../controls/Scene/Scene.tsx'
import { CHAPTERS } from '../../data/chapters.ts'
import { ChapterJump, ChapterList, QuickBar } from './ChapterNav.tsx'
import { useCurrentChapter, useHashNavigation } from './navigation.ts'
import { ThemeSwitch } from './theme/ThemeSwitch.tsx'
import styles from './PageTemplate.module.css'

const CHAPTER_IDS = CHAPTERS.map(({ id }) => id)

interface PageTemplateProps {
  /** 頁首插畫上的標題 */
  hero: ReactNode
  /** 依序放入各章節 */
  children: ReactNode
}

/** 整個網站的外框：工具列、頁首插畫、章節導覽、內容與頁尾。 */
export function PageTemplate({ hero, children }: PageTemplateProps) {
  useHashNavigation()
  const current = useCurrentChapter(CHAPTER_IDS)

  return (
    <div id="top">
      <a href="#content" className={styles.skip}>
        跳到內容
      </a>
      <div className={styles.toolbar}>
        <a href="#top" className={styles.brand}>
          山陰・山陽 2027
        </a>
        <ThemeSwitch />
        <div className={styles.sos}>
          <ButtonLink variant="sos" href="#help">
            緊急求助
          </ButtonLink>
        </div>
      </div>

      <header className={styles.hero}>
        <HeroScene />
        <div className={styles.heroText}>{hero}</div>
      </header>

      <div className={styles.layout}>
        <nav aria-label="全部章節" className={styles.sidebar}>
          <ChapterList current={current} />
        </nav>
        <main id="content" className={styles.main}>
          <ChapterJump />
          {children}
        </main>
      </div>

      <footer className={styles.footer}>
        山陰・山陽 2027｜旅遊規劃工具
        <br />
        <a href="#top">返回頂端 ↑</a> · <a href="#sources">資料來源與限制</a>
      </footer>
      <QuickBar current={current} />
    </div>
  )
}
