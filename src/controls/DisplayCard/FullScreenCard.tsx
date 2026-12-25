import { useEffect, useId, useRef } from 'react'
import { stopSpeaking } from '../../services/speech.ts'
import { ButtonLink, IconButton } from '../Button/Button.tsx'
import { Icon } from '../Icon/Icon.tsx'
import { CardActions } from './CardActions.tsx'
import { CardText } from './CardText.tsx'
import type { CardContent } from './content.ts'
import styles from './DisplayCard.module.css'

/**
 * 全螢幕展示卡，放到畫面上就會開啟；onClose 時由使用的一方移除。
 * 使用瀏覽器內建的對話框，Esc 或手機返回鍵可關閉，焦點會回到開啟它的按鈕。
 */
export function FullScreenCard({ card, onClose }: { card: CardContent; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal()
    return stopSpeaking
  }, [])

  return (
    <dialog ref={dialog} aria-labelledby={titleId} className={styles.full} onClose={onClose}>
      <div className={styles.top}>
        <h2 id={titleId} data-long={card.title.length > 20 || undefined}>{card.title}</h2>
        <IconButton label="關閉" onClick={() => dialog.current?.close()}>
          <Icon name="close" />
        </IconButton>
      </div>
      <div className={styles.paper}>
        <CardText card={card} />
      </div>
      {card.call && (
        <div className={styles.call}>
          <ButtonLink block href={`tel:${card.call}`}>
            <Icon name="phone" />
            撥打 {card.call}
          </ButtonLink>
        </div>
      )}
      <CardActions card={card} />
    </dialog>
  )
}
