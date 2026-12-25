import { FULL_SHRINES, SHORT_SHRINES } from '../../data/places.ts'
import { DayPlaceTable } from './DayPlaceTable.tsx'
import { RouteDetails } from './RouteDetails.tsx'

export function Shrines() {
  return (
    <RouteDetails
      short={
        <>
          <DayPlaceTable label="A 路線神社" columns={['日', '神社', '特色', '地圖']} places={SHORT_SHRINES} />
          <p>一般參拜免費；御守、御朱印等自選 ¥5,000–10,000 預留，不強制。社務所、停車與日御碕道路管制出發前核對。</p>
        </>
      }
      full={
        <DayPlaceTable
          label="B 路線神社與海岸"
          columns={['日期', '地點', '優先級／停留', '地圖']}
          places={FULL_SHRINES}
        />
      }
    />
  )
}
