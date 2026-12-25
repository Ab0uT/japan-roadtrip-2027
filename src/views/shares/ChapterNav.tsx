import { useRef } from 'react'
import { IconButton } from '../../controls/Button/Button.tsx'
import { Icon, type IconName } from '../../controls/Icon/Icon.tsx'
import { Select } from '../../controls/Select/Select.tsx'
import { CHAPTERS, type ChapterId } from '../../data/chapters.ts'
import { goTo } from './navigation.ts'
import styles from './ChapterNav.module.css'

/** 全部章節的清單，用於桌面側欄與手機選單。 */
export function ChapterList({ current, onNavigate }: { current: string; onNavigate?: () => void }) {
  return (
    <ul className={styles.list}>
      {CHAPTERS.map(({ id, label }) => (
        <li key={id}>
          <a href={`#${id}`} aria-current={id === current ? 'true' : undefined} onClick={onNavigate}>
            {label}
          </a>
        </li>
      ))}
    </ul>
  )
}

/** 下拉選單，選擇後前往章節。 */
export function ChapterJump() {
  return (
    <Select<ChapterId | ''>
      label="前往章節"
      hideLabel
      options={[{ value: '', label: `所有章節（${CHAPTERS.length} 個）` }, ...CHAPTERS.map(({ id, label }) => ({ value: id, label }))]}
      value=""
      onChange={(id) => id && goTo(id)}
    />
  )
}

const QUICK: readonly { id: ChapterId; label: string; icon: IconName }[] = [
  { id: 'fuel', label: '加油', icon: 'fuel' },
  { id: 'prep', label: '清單', icon: 'list' },
  { id: 'budget', label: '預算', icon: 'yen' },
  { id: 'language', label: '日語', icon: 'talk' },
]

/** 手機與平板底部的快速列，第一顆開啟全部章節。 */
export function QuickBar({ current }: { current: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const close = () => dialog.current?.close()

  return (
    <>
      <nav aria-label="快速列" className={styles.quick}>
        <button type="button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
          <Icon name="menu" />
          章節
        </button>
        {QUICK.map(({ id, label, icon }) => (
          <a key={id} href={`#${id}`}>
            <Icon name={icon} />
            {label}
          </a>
        ))}
      </nav>
      <dialog ref={dialog} aria-label="全部章節" className={styles.dialog}>
        <div className={styles.dialogTop}>
          <strong>全部章節（{CHAPTERS.length} 個）</strong>
          <IconButton label="關閉" onClick={close}>
            <Icon name="close" />
          </IconButton>
        </div>
        <ChapterList current={current} onNavigate={close} />
      </dialog>
    </>
  )
}
