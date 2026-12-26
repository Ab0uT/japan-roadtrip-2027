import { useEffect, useEffectEvent } from 'react'
import type { ChapterId } from '../data/chapters.ts'

type Handler = (item?: number) => void

const handlers = new Map<ChapterId, Set<Handler>>()

/** 請章節解除篩選。`item` 指定要顯示的項目，例如求助情境。 */
export function showHiddenContent(chapter: ChapterId, item?: number) {
  handlers.get(chapter)?.forEach((handler) => handler(item))
}

/** 有篩選或選項的章節用來回應 `showHiddenContent`。 */
export function useShowHiddenContent(chapter: ChapterId, handler: Handler) {
  const show = useEffectEvent(handler)

  useEffect(() => {
    const listener: Handler = (item) => show(item)
    const listeners = handlers.get(chapter) ?? new Set()
    handlers.set(chapter, listeners.add(listener))
    return () => {
      listeners.delete(listener)
    }
  }, [chapter])
}
