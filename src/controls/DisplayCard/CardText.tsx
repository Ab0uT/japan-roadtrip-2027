import { Fragment, type CSSProperties } from 'react'
import { splitPhrases } from '../../utils/japanese.ts'
import type { CardContent } from './content.ts'
import styles from './DisplayCard.module.css'

function textSize(text: string) {
  if (text.length <= 18) return 'short'
  return text.length <= 45 ? 'medium' : 'long'
}

export function CardText({ card: { ja, en, romaji } }: { card: CardContent }) {
  const phrases = ja ? splitPhrases(ja) : []
  // 字級依最長的一段縮小，讓每一段都能完整放進一行
  const longest = Math.max(1, ...phrases.map((phrase) => phrase.length))

  return (
    <div className={styles.text} data-size={textSize(ja ?? en ?? '')} style={{ '--longest': longest } as CSSProperties}>
      {ja && (
        <p lang="ja" className={styles.ja}>
          {phrases.map((phrase, index) => (
            <Fragment key={index}>
              {index > 0 && <wbr />}
              {phrase}
            </Fragment>
          ))}
        </p>
      )}
      {en && (
        <p lang="en" className={ja ? styles.en : styles.enOnly}>
          {en}
        </p>
      )}
      {ja && romaji && (
        <p lang="ja-Latn" className={styles.romaji}>
          {romaji}
        </p>
      )}
    </div>
  )
}
