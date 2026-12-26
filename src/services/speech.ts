export type SpeechLanguage = 'ja' | 'en'

/** unsupported：裝置沒有朗讀功能；no-voice：清單沒有該語言的語音，仍會嘗試朗讀；failed：朗讀中途出錯 */
export type SpeechProblem = 'unsupported' | 'no-voice' | 'failed'

const LOCALES = { ja: 'ja-JP', en: 'en-US' }

// 保留參照，避免 Chrome 在朗讀結束前回收物件而收不到錯誤
let current: SpeechSynthesisUtterance | null = null

/** 朗讀文字，會先停止正在朗讀的內容。無法朗讀或可能沒有聲音時呼叫 onProblem。 */
export function speak(text: string, language: SpeechLanguage, onProblem: (problem: SpeechProblem) => void) {
  if (!('speechSynthesis' in window)) return onProblem('unsupported')

  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = LOCALES[language]
  utterance.rate = 0.85
  utterance.onerror = ({ error }) => {
    // 重按朗讀或關閉展示卡造成的中斷不是錯誤
    if (error !== 'canceled' && error !== 'interrupted') onProblem('failed')
  }
  current = utterance
  speechSynthesis.cancel()

  // 清單不一定完整：部分 iPhone 沒有列出日語卻能朗讀（WebKit 250665），部分瀏覽器稍後才提供清單。
  // 因此只提示可能沒有聲音；之後若朗讀出錯，會改為顯示錯誤
  const voices = speechSynthesis.getVoices()
  if (voices.length && !voices.some(({ lang }) => lang.toLowerCase().startsWith(language))) onProblem('no-voice')
  speechSynthesis.speak(current)
}

export function stopSpeaking() {
  if ('speechSynthesis' in window) speechSynthesis.cancel()
}
