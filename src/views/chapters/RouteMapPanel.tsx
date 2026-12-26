import { useEffect, useRef, useState } from 'react'
import { ButtonLink } from '../../controls/Button/Button.tsx'
import { ChoiceGroup } from '../../controls/ChoiceGroup/ChoiceGroup.tsx'
import { Icon } from '../../controls/Icon/Icon.tsx'
import { RouteMap } from '../../controls/RouteMap/RouteMap.tsx'
import { DAYS, type RouteMode } from '../../data/itinerary.ts'
import { MAP_BOUNDS, STOP_LOCATIONS } from '../../data/stopLocations.ts'
import { MAP_URL } from '../../services/mapData.ts'
import { useMapReady } from '../../services/offline.ts'
import { setRouteMode, useRouteMode } from '../../services/routeMode.ts'
import { setSelectedDay, useSelectedDay } from '../../services/selectedDay.ts'
import { navigationUrl } from '../../utils/googleMaps.ts'
import styles from './RouteMapPanel.module.css'

// 事先算好，日期不變時地圖不會重新定位
const locate = (mode: RouteMode) =>
  DAYS[mode].map(({ stops }) => stops.map((name) => ({ name, ...STOP_LOCATIONS[name] })))
const MAP_STOPS = { short: locate('short'), full: locate('full') }

/** 所選路線與日期的站點地圖。新增的內容，不列入全站搜尋。 */
export function RouteMapPanel() {
  const mode = useRouteMode()
  const index = useSelectedDay()
  const offline = useMapReady()
  const panel = useRef<HTMLDivElement>(null)
  const [visited, setVisited] = useState(false)
  const day = DAYS[mode][index]

  // 前往本章才載入地圖
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some(({ isIntersecting }) => isIntersecting)) return
      setVisited(true)
      observer.disconnect()
    })
    observer.observe(panel.current!.closest('section')!)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={panel} data-search="off" className={styles.panel}>
      <div className={styles.choices}>
        <div className={styles.route}>
          <ChoiceGroup
            label="地圖路線"
            choices={[
              { value: 'short', label: 'A 島根精簡版' },
              { value: 'full', label: 'B 完整環狀' },
            ]}
            value={mode}
            onChange={setRouteMode}
          />
        </div>
        <div className={styles.days}>
          <ChoiceGroup
            label="地圖日期"
            variant="day"
            choices={DAYS[mode].map(({ date, weekday }, i) => ({ value: String(i), label: date, note: weekday }))}
            value={String(index)}
            onChange={(value) => setSelectedDay(Number(value))}
          />
        </div>
      </div>
      <div className={styles.columns}>
        <div data-print="off" className={styles.map}>
          <p className={styles.offline}>
            {offline && (
              <>
                <Icon name="check" />
                地圖已可離線使用
              </>
            )}
          </p>
          <RouteMap active={visited} stops={MAP_STOPS[mode][index]} url={MAP_URL} bounds={MAP_BOUNDS} />
        </div>
        <div className={styles.side}>
          <ol aria-label="地圖站點" className={styles.stops}>
            {day.stops.map((stop, i) => (
              <li key={i} lang="ja">
                {stop}
              </li>
            ))}
          </ol>
          <ButtonLink block href={navigationUrl(day.stops)} target="_blank" rel="noopener noreferrer">
            <Icon name="navigate" />
            用外部地圖導航
          </ButtonLink>
          <p className={styles.note}>虛線只表示順序，不是行車路線。外部導航需要網路。</p>
        </div>
      </div>
    </div>
  )
}
