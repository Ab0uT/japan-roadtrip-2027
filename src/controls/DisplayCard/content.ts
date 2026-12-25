export interface CardContent {
  /** 給使用者自己看的中文標題 */
  title: string
  ja?: string
  en?: string
  /** 日文的羅馬拼音 */
  romaji?: string
  /** 全螢幕時提供撥號按鈕的電話，例如 119 */
  call?: string
}

export type CardLanguage = 'both' | 'ja' | 'en'

export const CARD_LANGUAGES: readonly { value: CardLanguage; label: string }[] = [
  { value: 'both', label: '日文＋英文' },
  { value: 'ja', label: '日文' },
  { value: 'en', label: '英文' },
]

/** 只留下選擇的語言 */
export function inLanguage({ ja, en, ...card }: CardContent, language: CardLanguage): CardContent {
  return { ...card, ja: language === 'en' ? undefined : ja, en: language === 'ja' ? undefined : en }
}

/** 複製時的內容，與畫面顯示的文字相同 */
export function cardText({ title, ja, en, romaji }: CardContent) {
  return [title, ja, en, ja && romaji].filter(Boolean).join('\n')
}
