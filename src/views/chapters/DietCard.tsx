import { useState } from 'react'
import { CheckGroup } from '../../controls/CheckGroup/CheckGroup.tsx'
import { CARD_LANGUAGES, inLanguage, type CardLanguage } from '../../controls/DisplayCard/content.ts'
import { DisplayCard } from '../../controls/DisplayCard/DisplayCard.tsx'
import { Notice } from '../../controls/Notice/Notice.tsx'
import { Select } from '../../controls/Select/Select.tsx'
import { DIET_REASONS, dietCard, INGREDIENTS, type DietReason } from '../../data/diet.ts'
import { readFlag, writeFlag } from '../../services/storage.ts'
import styles from './chapter.module.css'

const NAMES = INGREDIENTS.map(({ name }) => name)

/** 飲食卡：勾選要避免的食材與原因，產生給店員看的詢問卡。勾選的食材會保留在本機瀏覽器。 */
export function DietCard() {
  const [checked, setChecked] = useState(() => INGREDIENTS.map((_, index) => readFlag(`diet-${index}`)))
  const [reason, setReason] = useState<DietReason>('preference')
  const [language, setLanguage] = useState<CardLanguage>('both')
  const [saved, setSaved] = useState(true)

  const change = (index: number, value: boolean) => {
    setChecked(checked.with(index, value))
    setSaved(writeFlag(`diet-${index}`, value))
  }

  return (
    <>
      <CheckGroup label="要避免的食材" options={NAMES} checked={checked} onChange={change} />
      <div role="alert">{!saved && <Notice>瀏覽器無法儲存，關閉頁面後需要重新勾選。</Notice>}</div>
      <div className={styles.form}>
        <Select label="避免原因" options={DIET_REASONS} value={reason} onChange={setReason} />
        <Select label="顯示語言" options={CARD_LANGUAGES} value={language} onChange={setLanguage} />
      </div>
      <DisplayCard card={inLanguage(dietCard(INGREDIENTS.filter((_, index) => checked[index]), reason), language)} />
    </>
  )
}
