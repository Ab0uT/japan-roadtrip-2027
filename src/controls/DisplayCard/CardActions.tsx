import { useId, useState } from 'react'
import { copyText } from '../../services/clipboard.ts'
import { speak, type SpeechLanguage, type SpeechProblem } from '../../services/speech.ts'
import { Button } from '../Button/Button.tsx'
import { Toast, type ToastMessage } from '../Toast/Toast.tsx'
import { cardText, type CardContent } from './content.ts'
import styles from './DisplayCard.module.css'

const PROBLEMS: Record<SpeechProblem, string> = {
  unsupported: '此裝置不支援朗讀，請直接展示文字',
  'no-voice': '此裝置沒有這個語言的語音，請直接展示文字',
  failed: '朗讀不可用，請直接展示文字',
}

/** 展示卡的按鈕。沒有 onShow 時不顯示「全螢幕展示」。 */
export function CardActions({ card, onShow }: { card: CardContent; onShow?: () => void }) {
  const [message, setMessage] = useState<ToastMessage | null>(null)
  // 無法自動複製的內容；卡片換了內容就不再顯示
  const [manual, setManual] = useState('')
  const manualId = useId()
  const text = cardText(card)

  const copy = async () => {
    const copied = await copyText(text)
    setManual(copied ? '' : text)
    if (copied) setMessage({ text: '已複製' })
  }
  const read = (content: string, language: SpeechLanguage) =>
    speak(content, language, (problem) => setMessage({ text: PROBLEMS[problem] }))

  const { ja, en } = card
  return (
    <>
      {manual === text && (
        <div className={styles.manual}>
          <label htmlFor={manualId}>無法自動複製，請長按或按 Ctrl+C 手動複製文字</label>
          <textarea
            id={manualId}
            readOnly
            rows={4}
            value={text}
            ref={(field) => {
              field?.focus()
              field?.select()
            }}
          />
        </div>
      )}
      <div className={styles.actions}>
        {onShow && (
          <Button aria-haspopup="dialog" onClick={onShow}>
            全螢幕展示
          </Button>
        )}
        {ja && (
          <Button variant="outline" onClick={() => read(ja, 'ja')}>
            日語朗讀
          </Button>
        )}
        {en && (
          <Button variant="outline" onClick={() => read(en, 'en')}>
            英文朗讀
          </Button>
        )}
        <Button variant="outline" onClick={copy}>
          複製文字
        </Button>
      </div>
      <Toast message={message} onClose={() => setMessage(null)} />
    </>
  )
}
