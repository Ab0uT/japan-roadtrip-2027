import { useState } from 'react'
import { FullScreenCard } from '../../controls/DisplayCard/FullScreenCard.tsx'
import { TextField } from '../../controls/TextField/TextField.tsx'
import { PHRASES, type Phrase } from '../../data/phrases.ts'
import { useShowHiddenContent } from '../../services/hiddenContent.ts'
import { normalizeText } from '../../utils/text.ts'
import styles from './PhraseList.module.css'

/** 可搜尋的日語句子，點選後全螢幕展示。 */
export function PhraseList() {
  const [query, setQuery] = useState('')
  const [shown, setShown] = useState<Phrase | null>(null)

  const keyword = normalizeText(query)
  const matches = PHRASES.filter(({ zh, ja, romaji }) => normalizeText(zh + ja + romaji).includes(keyword))
  useShowHiddenContent('language', () => setQuery(''))
  const result = matches.length ? `找到 ${matches.length} 句` : '沒有符合的句子，可換個說法或看下方的補充句'

  return (
    <>
      <TextField
        label="搜尋日語"
        hideLabel
        type="search"
        placeholder="搜尋：加油、廁所、事故…"
        value={query}
        onChange={setQuery}
        hint={keyword && result}
      />
      <div className={styles.list}>
        {PHRASES.map((phrase) => (
          <button
            key={phrase.ja}
            type="button"
            aria-haspopup="dialog"
            hidden={!matches.includes(phrase)}
            data-search="item"
            className={styles.phrase}
            onClick={() => setShown(phrase)}
          >
            <small>{phrase.zh}</small>
            <span lang="ja">{phrase.ja}</span>
            <small>{phrase.romaji}</small>
          </button>
        ))}
      </div>
      {shown && <FullScreenCard card={{ title: shown.zh, ja: shown.ja }} onClose={() => setShown(null)} />}
    </>
  )
}
