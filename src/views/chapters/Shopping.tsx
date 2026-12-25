import { ExternalLink, MapLink } from '../../controls/ExternalLink/ExternalLink.tsx'
import { Table } from '../../controls/Table/Table.tsx'
import { FULL_SHOPS, SHORT_SHOPS, type Shop } from '../../data/places.ts'
import { RouteDetails } from './RouteDetails.tsx'

const rows = (shops: readonly Shop[]) =>
  shops.map(({ name, note, query, official }) => [
    name,
    note,
    <>
      <MapLink name={name} query={query} />
      {official && (
        <>
          {' · '}
          <ExternalLink href={official}>官方 ↗</ExternalLink>
        </>
      )}
    </>,
  ])

export function Shopping() {
  return (
    <RouteDetails
      short={<Table label="A 路線採購地點" columns={['地點', '用途', '地圖']} rows={rows(SHORT_SHOPS)} stack />}
      full={
        <>
          <p>
            Day 3 周南超市藥妝；Day 4 倉敷主要採購，入住休息後再出門，疲勞則取消。Day 5 機場補買，不延誤還車。
          </p>
          <Table label="B 路線採購地點" columns={['地點', '用途', '連結']} rows={rows(FULL_SHOPS)} stack />
          <p>倉敷美觀地區：工藝、帆布、牛仔布。營業時間、停車及店鋪待2027年複核。</p>
        </>
      }
    />
  )
}
