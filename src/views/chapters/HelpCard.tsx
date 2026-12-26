import { useState } from 'react'
import { CARD_LANGUAGES, inLanguage, type CardLanguage } from '../../controls/DisplayCard/content.ts'
import { DisplayCard } from '../../controls/DisplayCard/DisplayCard.tsx'
import { Select } from '../../controls/Select/Select.tsx'
import { HELP_PHRASES } from '../../data/helpPhrases.ts'
import { useShowHiddenContent } from '../../services/hiddenContent.ts'
import styles from './chapter.module.css'

const SITUATIONS = HELP_PHRASES.map(({ title }, index) => ({ value: String(index), label: title }))

/** 大字求助卡：選擇情境與語言後展示。 */
export function HelpCard() {
  const [situation, setSituation] = useState('0')
  const [language, setLanguage] = useState<CardLanguage>('both')
  useShowHiddenContent('help', (item) => item !== undefined && setSituation(String(item)))

  return (
    <>
      <div className={styles.form}>
        <Select label="情境" options={SITUATIONS} value={situation} onChange={setSituation} />
        <Select label="語言" options={CARD_LANGUAGES} value={language} onChange={setLanguage} />
      </div>
      <div id="help-card">
        <DisplayCard card={inLanguage(HELP_PHRASES[Number(situation)], language)} />
      </div>
    </>
  )
}
