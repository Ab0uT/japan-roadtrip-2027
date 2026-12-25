import { CHAPTERS, type Chapter } from './data/chapters.ts'
import { ChapterTemplate } from './views/shares/ChapterTemplate.tsx'
import { PageTemplate } from './views/shares/PageTemplate.tsx'
import styles from './App.module.css'

function App() {
  return (
    <PageTemplate
      hero={
        <>
          <h1 className={styles.title}>
            <span>島根・山陰山陽</span> <span>自駕旅遊指南</span>
          </h1>
          <p className={styles.subtitle}>米子進出・五天四夜・1–6 人（單人優先）</p>
        </>
      }
    >
      {CHAPTERS.map((chapter: Chapter) => (
        // 內容由 T008 起逐章搬入，段落網址先指向所屬章節
        <ChapterTemplate key={chapter.id} chapter={chapter}>
          {chapter.anchors?.map((anchor) => (
            <span key={anchor} id={anchor} />
          ))}
          <p>內容搬移中。</p>
        </ChapterTemplate>
      ))}
    </PageTemplate>
  )
}

export default App
