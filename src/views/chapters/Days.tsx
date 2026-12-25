import { Fragment } from 'react'
import { Disclosure } from '../../controls/Disclosure/Disclosure.tsx'
import { Table } from '../../controls/Table/Table.tsx'
import { FULL_DAYS, SHORT_DAYS } from '../../data/itinerary.ts'
import { useRouteMode } from '../../services/routeMode.ts'

export function Days() {
  const mode = useRouteMode()

  return (
    <>
      <Disclosure summary="A｜島根深度漫遊（預設）" open={mode === 'short'}>
        <p>
          五天四夜，350–500 km 初估，駕駛約 7.5–10
          小時（不含額外神社）；單人優先。每日保留休息，睡意即安全停車。
        </p>
        <Table
          label="A 路線每日行程"
          columns={['日期', '行程', '駕駛估算', '住宿', '時間框架']}
          rows={SHORT_DAYS.map((day) => [day.date, day.summary, day.driving, day.stay, day.timeframe])}
          stack
        />
      </Disclosure>
      <Disclosure summary="B｜完整環狀路線（V4）" open={mode === 'full'}>
        <p>
          時間與車程均為規劃估算，非導航實測或已訂位；日本時間比台灣快一小時。廣島市區、宮島不納入。秋芳洞、秋吉台、錦帶橋僅為替代選項。
        </p>
        {FULL_DAYS.map((day, index) => {
          const heading = `Day ${index + 1}｜${day.date}（${day.weekday}） ${day.title}`
          return (
            <Fragment key={day.date}>
              <h3>{heading}</h3>
              <p>
                住宿：{day.stay}｜駕駛估算：{day.driving}
              </p>
              <Table label={heading} columns={['時間', '活動']} rows={day.schedule} />
            </Fragment>
          )
        })}
        <h3>單人疲勞管理</h3>
        <p>
          合計駕駛約12.5–17小時（尚未逐段核算）。每60–90分鐘評估休息，睡意出現立即安全停車；第一天及返程優先減少景點，第三天留作恢復日。每天盡量保留兩小時彈性。
        </p>
      </Disclosure>
    </>
  )
}
