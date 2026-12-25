import { MapLink } from '../../controls/ExternalLink/ExternalLink.tsx'
import { Notice } from '../../controls/Notice/Notice.tsx'
import { Table } from '../../controls/Table/Table.tsx'
import { REST_SPOTS } from '../../data/places.ts'

export function Chairing() {
  return (
    <>
      <p>
        選用活動，不是新增必去景點。A 島根精簡版優先；B
        完整版只在順路且有餘裕時停留。每日選一處即可，無須完成清單。
      </p>
      <Notice>
        以下為環境候選，未確認各管理單位允許自備折疊椅。遵守現場告示，必要時詢問；不允許就使用公共座椅。海岸遇強風、大浪或警報時取消。
      </Notice>
      <Table
        label="休息地點"
        columns={['A 版日期', '地點／導航', '景觀', '停留', '設施與注意']}
        header={1}
        rows={REST_SPOTS.map(({ date, name, query, view, duration, note }) => [
          date,
          <MapLink key="map" name={name} query={query}>
            {name}
          </MapLink>,
          view,
          duration,
          note,
        ])}
        stack
      />
      <h3>留白日：5/19</h3>
      <p>
        多伎海岸買咖啡後坐一至兩小時，視心情返回出雲。石見銀山、溫泉津與額外神社均可省略。5/20 岸公園與 Green Park
        擇一，保留採購及休息時間。5/21 不因發呆延誤還車。B 版可在多伎海岸順路短休，不折返。
      </p>
      <h3>裝備與規則</h3>
      <p>
        選用：輕量折疊露營椅（約 0.8–1.5
        kg）、保溫瓶、防風外套、防曬、小垃圾袋、沙地防陷配件。無須帳篷、爐具或折疊桌。椅子建議托運，出發前確認航空及安檢規定。
      </p>
      <p>
        不在車道、停車格、路肩、私人土地、農田、祭祀區或禁止區架椅；不生火、不搭帳篷、不留垃圾。不選過於偏僻或無法安全撤離的海岸。發呆不能取代睡眠，疲倦時先停止駕駛。
      </p>
      <h3>詢問管理人員</h3>
      <p lang="ja">ここで折りたたみ椅子を使って休憩してもいいですか？</p>
      <p>May I use a folding chair to rest here? 可以在這裡使用折疊椅休息嗎？</p>
    </>
  )
}
