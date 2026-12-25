export interface CardContent {
  /** 給使用者自己看的中文標題 */
  title: string
  ja?: string
  en?: string
  /** 日文的羅馬拼音 */
  romaji?: string
}

/** 複製時的內容，與畫面顯示的文字相同 */
export function cardText({ title, ja, en, romaji }: CardContent) {
  return [title, ja, en, ja && romaji].filter(Boolean).join('\n')
}
