import type { ReactNode } from 'react'
import { Disclosure } from '../../controls/Disclosure/Disclosure.tsx'
import { useRouteMode } from '../../services/routeMode.ts'

interface RouteDetailsProps {
  short: ReactNode
  full: ReactNode
  shortSummary?: string
  fullSummary?: string
}

/** 兩條路線各自的內容，只展開目前選擇的路線。 */
export function RouteDetails({
  short,
  full,
  shortSummary = 'A｜島根深度漫遊（預設）',
  fullSummary = 'B｜完整環狀路線（V4）',
}: RouteDetailsProps) {
  const mode = useRouteMode()

  return (
    <>
      <Disclosure summary={shortSummary} open={mode === 'short'}>
        {short}
      </Disclosure>
      <Disclosure summary={fullSummary} open={mode === 'full'}>
        {full}
      </Disclosure>
    </>
  )
}
