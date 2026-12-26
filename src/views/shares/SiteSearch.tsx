import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { IconButton } from '../../controls/Button/Button.tsx'
import { Icon } from '../../controls/Icon/Icon.tsx'
import { TextField } from '../../controls/TextField/TextField.tsx'
import { showHiddenContent } from '../../services/hiddenContent.ts'
import { searchEntries } from '../../utils/search.ts'
import { revealElement } from './navigation.ts'
import { collectEntries, previewOf, type PageEntry } from './searchIndex.ts'
import styles from './SiteSearch.module.css'

const SHOWN = 30
const PREVIEW_LENGTH = 125

/** 頁首的全站搜尋。桌面顯示為搜尋列，手機只顯示圖示，按下後在對話框內搜尋。 */
export function SiteSearch() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [entries, setEntries] = useState<PageEntry[]>([])
  const [query, setQuery] = useState('')

  const open = () => {
    // 每次開啟都重新收集，才會包含使用者調整後的內容
    setEntries(collectEntries())
    dialog.current?.showModal()
  }
  const close = () => dialog.current?.close()
  const go = (entry: PageEntry) => {
    close()
    // 先讓章節顯示該內容，才能捲動到位
    flushSync(() => showHiddenContent(entry.chapter, entry.item))
    history.replaceState(null, '', `#${entry.element.id || entry.chapter}`)
    revealElement(entry.element, true)
  }

  const results = searchEntries(entries, query)
  const count = results.length > SHOWN ? `找到 ${results.length} 筆，顯示前 ${SHOWN} 筆` : `找到 ${results.length} 筆`
  const message = results.length ? count : '找不到相符內容，試試其他關鍵字。'

  return (
    <>
      <button type="button" aria-label="全站搜尋" aria-haspopup="dialog" className={styles.open} onClick={open}>
        <Icon name="search" />
        <span>搜尋加油、119、停車</span>
      </button>
      <dialog ref={dialog} aria-label="全站搜尋" className={styles.dialog} onClose={() => setQuery('')}>
        <div className={styles.top}>
          <div className={styles.field}>
            <TextField
              label="全站搜尋"
              hideLabel
              type="search"
              placeholder="搜尋：加油、119、牛肉、eSIM、停車…"
              value={query}
              onChange={setQuery}
              hint={query.trim() && message}
            />
          </div>
          <IconButton label="關閉搜尋" onClick={close}>
            <Icon name="close" />
          </IconButton>
        </div>
        <ol aria-label="搜尋結果" className={styles.results}>
          {results.slice(0, SHOWN).map((entry, index) => (
            <li key={index}>
              <button type="button" onClick={() => go(entry)}>
                <strong>{entry.title}</strong>
                {!entry.isChapter && <small>{previewOf(entry).slice(0, PREVIEW_LENGTH)}</small>}
              </button>
            </li>
          ))}
        </ol>
      </dialog>
    </>
  )
}
