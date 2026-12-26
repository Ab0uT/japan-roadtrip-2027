import { ExternalLink } from '../../controls/ExternalLink/ExternalLink.tsx'
import { Table } from '../../controls/Table/Table.tsx'
import { FULL_DAYS, SHORT_DAYS } from '../../data/itinerary.ts'
import { navigationUrl } from '../../utils/googleMaps.ts'
import { RouteDetails } from './RouteDetails.tsx'
import { RouteMapPanel } from './RouteMapPanel.tsx'

export function Route() {
  return (
    <>
      <RouteMapPanel />
      <RouteDetails
        short={
          <>
            <Table
              label="A 路線分段導航"
              columns={['日期', '分段路線', '導航']}
              rows={SHORT_DAYS.map(({ date, stops }) => [
                date,
                stops.join(' → '),
                <ExternalLink key="map" href={navigationUrl(stops)}>
                  導航 ↗
                </ExternalLink>,
              ])}
              stack
            />
            <p>導航以大森為第三天示例，溫泉津可替代；起訖為住宿所在地區，加油點確定後調整。路程未實測。</p>
          </>
        }
        full={
          <>
            <p>
              米子 → 玉造 → 出雲 → 大田方向 → 萩 → 防府 → 周南 → 廿日市 → 倉敷 → 米子。以下為分段導航，不含選用景點，實際住宿確定後修改起訖。
            </p>
            <Table
              label="B 路線分段導航"
              columns={['日期', '路線', '導航']}
              rows={FULL_DAYS.map(({ date, weekday, stops }) => [
                `${date}（${weekday}）`,
                stops.join(' → '),
                <ExternalLink key="map" href={navigationUrl(stops)}>
                  分段導航 ↗
                </ExternalLink>,
              ])}
              stack
            />
            <p>V3 的750–900公里為舊線估算，不沿用為新版精確里程。高速公路通行費及總里程待逐段核算。</p>
          </>
        }
      />
    </>
  )
}
