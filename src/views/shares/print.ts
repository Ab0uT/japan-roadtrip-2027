import { useEffect } from 'react'

/** 列印前展開全部收合的內容，列印後恢復原狀。 */
export function usePrintAll() {
  useEffect(() => {
    let opened: HTMLDetailsElement[] = []
    const expand = () => {
      opened = [...document.querySelectorAll<HTMLDetailsElement>('details:not([open])')]
      for (const details of opened) details.open = true
    }
    const restore = () => {
      for (const details of opened) details.open = false
      opened = []
    }
    window.addEventListener('beforeprint', expand)
    window.addEventListener('afterprint', restore)
    return () => {
      window.removeEventListener('beforeprint', expand)
      window.removeEventListener('afterprint', restore)
    }
  }, [])
}
