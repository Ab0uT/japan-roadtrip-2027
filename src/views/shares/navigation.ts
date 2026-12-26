import { useEffect, useState } from 'react'

const HIGHLIGHT_MS = 3500

/** 展開收合的內容後捲動到位。`highlight` 會短暫標示，並讓鍵盤從該處繼續操作。 */
export function revealElement(target: Element, highlight = false) {
  for (let details = target.closest('details'); details; details = details.parentElement?.closest('details') ?? null)
    details.open = true
  target.scrollIntoView()
  if (!highlight) return

  if (target instanceof HTMLElement) {
    if (target.tabIndex < 0) target.tabIndex = -1
    target.focus({ preventScroll: true })
  }
  document.querySelector('[data-found]')?.removeAttribute('data-found')
  target.setAttribute('data-found', '')
  setTimeout(() => target.removeAttribute('data-found'), HIGHLIGHT_MS)
}

/** 找不到對應內容時不動作。 */
function reveal(id: string) {
  const target = document.getElementById(id)
  if (target) revealElement(target)
}

function currentHash() {
  try {
    return decodeURIComponent(location.hash.slice(1))
  } catch {
    return ''
  }
}

/** 前往章節並更新網址；已在該網址時重新捲動。 */
export function goTo(id: string) {
  if (currentHash() === id) reveal(id)
  else location.hash = id
}

/** 內容由程式產生，瀏覽器開啟頁面時還找不到網址指定的章節，因此在畫面完成後處理。 */
export function useHashNavigation() {
  useEffect(() => {
    const follow = () => reveal(currentHash())
    follow()
    window.addEventListener('hashchange', follow)
    return () => window.removeEventListener('hashchange', follow)
  }, [])
}

/** 目前閱讀到的章節，供選單標示。 */
export function useCurrentChapter(ids: readonly string[]) {
  const [current, setCurrent] = useState(ids[0])

  useEffect(() => {
    // 只看畫面上方四分之一處的一條線，同時間只會落在一個章節
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setCurrent(entry.target.id)
      },
      { rootMargin: '-25% 0px -75% 0px' },
    )
    for (const id of ids) {
      const section = document.getElementById(id)
      if (section) observer.observe(section)
    }
    return () => observer.disconnect()
  }, [ids])

  return current
}
