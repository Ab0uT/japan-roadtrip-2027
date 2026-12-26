import { useState } from 'react'
import { CardActions } from './CardActions.tsx'
import { CardText } from './CardText.tsx'
import type { CardContent } from './content.ts'
import { FullScreenCard } from './FullScreenCard.tsx'
import styles from './DisplayCard.module.css'

/** 給當地人看的文字卡，可全螢幕展示、複製與朗讀。 */
export function DisplayCard({ card }: { card: CardContent }) {
  const [open, setOpen] = useState(false)

  return (
    <div data-search="off">
      <div className={styles.inline} aria-live="polite">
        <strong>{card.title}</strong>
        <CardText card={card} />
      </div>
      <CardActions card={card} onShow={() => setOpen(true)} />
      {open && <FullScreenCard card={card} onClose={() => setOpen(false)} />}
    </div>
  )
}
