import type { ReactNode } from 'react'
import { ChapterScene } from '../../controls/Scene/Scene.tsx'
import type { Chapter } from '../../data/chapters.ts'
import styles from './ChapterTemplate.module.css'

/** 每個章節共用的外框：主題插畫、標題與內容。 */
export function ChapterTemplate({ chapter, children }: { chapter: Chapter; children?: ReactNode }) {
  const titleId = `${chapter.id}-title`

  return (
    <section id={chapter.id} aria-labelledby={titleId} className={styles.chapter}>
      <div data-print="off">
        <ChapterScene motif={chapter.motif} />
      </div>
      <div className={styles.body}>
        {chapter.eyebrow && <div className={styles.eyebrow}>{chapter.eyebrow}</div>}
        <h2 id={titleId} className={styles.title}>
          {chapter.title}
        </h2>
        {children}
      </div>
    </section>
  )
}
