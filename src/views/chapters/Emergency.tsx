import { LinkRow } from '../../controls/LinkRow/LinkRow.tsx'
import { Table } from '../../controls/Table/Table.tsx'

export function Emergency() {
  return (
    <>
      <Table
        label="出發前速查與事故提醒"
        columns={['電話', '用途']}
        rows={[
          [<><a href="tel:110">110</a></>, '警察、交通事故'],
          [<><a href="tel:119">119</a></>, '救護車、消防'],
          [<><a href="tel:05038162787">050-3816-2787</a></>, 'JNTO 遊客熱線（中文）'],
        ]}
      />
      <p>
        事故先確保安全，傷者打119，報警110，通知租車與保險公司，不私下和解。安全時記錄位置、車損及對方資料。高速故障開警示燈，安全撤至護欄外求援。
      </p>
      <p>
        官方資訊（需連線）：
      </p>
      <LinkRow
        links={[
          ['https://www.tigerairtw.com/zh-TW/', '台灣虎航 ↗'],
          ['https://www.yonago-air.com/', '米子機場 ↗'],
          ['https://karusuto.com/zh_tw/spot-information/akiyoshido/', '秋芳洞 ↗'],
          ['https://rent.toyota.co.jp/global_zh-tw/guide/insurance.html', 'Toyota 租車保險 ↗'],
          ['https://www.japan.travel/tw/', 'JNTO 日本觀光局 ↗'],
        ]}
      />
    </>
  )
}
