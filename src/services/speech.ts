export type SpeechLanguage = 'ja' | 'en'

/** unsupported：裝置沒有朗讀功能；no-voice：沒有該語言的語音；failed：朗讀中途出錯 */
export type SpeechProblem = 'unsupported' | 'no-voice' | 'failed'

const LOCALES = { ja: 'ja-JP', en: 'en-US' }

// 保留參照，避免 Chrome 在朗讀結束前回收物件而收不到錯誤
let current: SpeechSynthesisUtterance | null = null

/** 朗讀文字，會先停止正在朗讀的內容。無法朗讀時呼叫 onProblem。 */
export function speak(text: string, language: SpeechLanguage, onProblem: (problem: SpeechProblem) => void) {
  if (!('speechSynthesis' in window)) return onProblem('unsupported')

  // 部分瀏覽器稍後才提供語音清單，清單是空的時候仍嘗試朗讀
  const voices = speechSynthesis.getVoices()
  if (voices.length && !voices.some(({ lang }) => lang.toLowerCase().startsWith(language))) return onProblem('no-voice')

  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = LOCALES[language]
  utterance.rate = 0.85
  utterance.onerror = ({ error }) => {
    // 重按朗讀或關閉展示卡造成的中斷不是錯誤
    if (error !== 'canceled' && error !== 'interrupted') onProblem('failed')
  }
  current = utterance
  speechSynthesis.cancel()
  speechSynthesis.speak(current)
}

export function stopSpeaking() {
  if ('speechSynthesis' in window) speechSynthesis.cancel()
}
