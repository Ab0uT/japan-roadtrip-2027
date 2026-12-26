import { useEffect, useState, type ComponentType } from 'react'
import { Button } from '../Button/Button.tsx'
import type { MapCanvasProps } from './MapCanvas.tsx'
import styles from './RouteMap.module.css'

type Problem = 'unsupported' | 'offline' | 'failed'

const MESSAGES: Record<Problem, string> = {
  unsupported: '這個裝置或瀏覽器無法顯示地圖，請改用站點清單與外部導航。',
  offline: '地圖尚未下載，請連線後再開啟。',
  failed: '地圖載入失敗，請稍後再試，或改用站點清單與外部導航。',
}

function supportsMap() {
  try {
    return Boolean(document.createElement('canvas').getContext('webgl2'))
  } catch {
    return false
  }
}

interface RouteMapProps extends Omit<MapCanvasProps, 'onError'> {
  /** 使用者前往地圖後才設為 true，在此之前不載入地圖程式 */
  active: boolean
}

/** 路線地圖。只供查看位置，不提供導航；無法顯示時說明原因。 */
export function RouteMap({ active, ...map }: RouteMapProps) {
  const [Canvas, setCanvas] = useState<ComponentType<MapCanvasProps>>()
  const [problem, setProblem] = useState<Problem>()

  const fail = () => setProblem(navigator.onLine ? 'failed' : 'offline')

  useEffect(() => {
    if (!active || Canvas || problem) return
    let cancelled = false
    const load = async () => {
      if (!supportsMap()) return setProblem('unsupported')
      try {
        const { default: component } = await import('./MapCanvas.tsx')
        if (!cancelled) setCanvas(() => component)
      } catch (error) {
        console.error('地圖程式載入失敗：', error)
        if (!cancelled) setProblem(navigator.onLine ? 'failed' : 'offline')
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [active, Canvas, problem])

  return (
    <div className={styles.frame}>
      <div className={styles.map}>
        {problem ? (
          <div role="status" className={styles.message}>
            <p>{MESSAGES[problem]}</p>
            {problem !== 'unsupported' && (
              // 瀏覽器會記住載入失敗的程式檔，必須重新整理頁面才能再試
              <Button variant="outline" onClick={() => (Canvas ? setProblem(undefined) : location.reload())}>
                重新載入地圖
              </Button>
            )}
          </div>
        ) : Canvas ? (
          <Canvas {...map} onError={fail} />
        ) : (
          <p className={styles.message}>地圖載入中…</p>
        )}
      </div>
      <p className={styles.source}>
        地圖資料：
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
          © OpenStreetMap contributors
        </a>
        （ODbL）、
        <a href="https://protomaps.com" target="_blank" rel="noopener noreferrer">
          Protomaps
        </a>
      </p>
    </div>
  )
}
