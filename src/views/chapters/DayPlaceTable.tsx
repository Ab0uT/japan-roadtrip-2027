import { MapLink } from '../../controls/ExternalLink/ExternalLink.tsx'
import { Table } from '../../controls/Table/Table.tsx'
import type { DayPlace } from '../../data/places.ts'

interface DayPlaceTableProps {
  label: string
  columns: readonly [day: string, name: string, note: string, link: string]
  places: readonly DayPlace[]
}

/** 依行程日期列出的地點，附地圖連結。 */
export function DayPlaceTable({ label, columns, places }: DayPlaceTableProps) {
  return (
    <Table
      label={label}
      columns={columns}
      header={1}
      rows={places.map(({ day, name, note, query }) => [day, name, note, <MapLink key="map" name={name} query={query} />])}
      stack
    />
  )
}
