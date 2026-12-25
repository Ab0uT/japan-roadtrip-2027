import type { ReactNode } from 'react'
import { Disclosure } from '../../controls/Disclosure/Disclosure.tsx'
import { useRouteMode } from '../../services/routeMode.ts'

/** 兩條路線各自的內容，只展開目前選擇的路線。 */
export function RouteDetails({ short, full }: { short: ReactNode; full: ReactNode }) {
  const mode = useRouteMode()

  return (
    <>
      <Disclosure summary="A｜島根深度漫遊（預設）" open={mode === 'short'}>
        {short}
      </Disclosure>
      <Disclosure summary="B｜完整環狀路線（V4）" open={mode === 'full'}>
        {full}
      </Disclosure>
    </>
  )
}
