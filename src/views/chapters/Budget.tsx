import { MapLink } from '../../controls/ExternalLink/ExternalLink.tsx'
import { Table } from '../../controls/Table/Table.tsx'
import { FULL_STAYS } from '../../data/stays.ts'
import { BudgetCalculator } from './BudgetCalculator.tsx'
import styles from './chapter.module.css'
import { DayPlaceTable } from './DayPlaceTable.tsx'
import { RouteDetails } from './RouteDetails.tsx'

export function Budget() {
  return (
    <>
      <p>
        以下為新台幣規劃值，非訂位報價。機票為實付、住宿為 A 路線訂房合計；其他以 1 日圓＝NT$0.22 保守估算，可調整輸入。共同支出按人數平均，個人購物另計。
      </p>
      <BudgetCalculator />
      <p className={styles.small}>
        預設單人一房；多人可調整；三人如訂三人房可手動調整房數與房價。5–6 人若需兩車請調高租車、補償及油資。包含餐食的旅館可能與餐飲預算重疊，可自行扣減；避免將保險重複加計。備用金屬預留，不等於必然支出。
      </p>
      <h3>單人預算範圍</h3>
      <p>A 精簡版約 NT$31,200–52,600；B 完整版約 NT$33,300–55,900（未含購物，規劃值）。切換模式會重設道路費及購物預設。</p>
      <RouteDetails
        short={
          <>
            <p>
              實際預估總花費約 NT$32,000–34,000（未含大量購物），上限目標 NT$40,000。機票已付 NT$8,962；四晚住宿全數已訂，合計約 NT$6,450；租車未訂，參考價約 NT$8,570（含安心 W 與 ETC 卡）。
            </p>
            <Table
              label="A 路線住宿"
              columns={['日期', '住宿（已訂）', '金額', '備註', '查詢']}
              header={1}
              rows={[
                [
                  '5/17',
                  '松江｜天然溫泉 湯屋天神',
                  '¥5,292',
                  '2027/05/09 23:59（JST）前免費取消。無專用停車場，停鄰近投幣停車場',
                  <MapLink key="map" name="湯屋天神 松江" />,
                ],
                [
                  '5/18–19',
                  '出雲｜出雲站前超級飯店（連住 2 晚）',
                  '¥14,516',
                  '停車 ¥900／晚、預約制；是否已含停車待確認信核對',
                  <MapLink key="map" name="スーパーホテル出雲駅前" />,
                ],
                [
                  '5/20',
                  '玉造溫泉｜玉造長生閣',
                  'US$75.91',
                  '含早餐、不含晚餐；停車免費；15:00 起入住，最晚入住時間待確認信核對',
                  <MapLink key="map" name="玉造温泉 長生閣" />,
                ],
              ]}
              stack
            />
          </>
        }
        full={
          <>
            <h3 id="stay-candidates">四晚住宿候選</h3>
            <p>
              第一晚優先出雲市以降低搭機疲勞；多伎、大田、溫泉津備選。其餘萩、周南、倉敷。優先私人客房、禁菸、獨立衛浴、停車、近期評論穩定、平價旅館，不追求豪華。以下為先前討論的評論快照，未重新核對，未完成令人不安的公開傳聞及近期負評審查，非保證。單人價格及空房待確認。
            </p>
            <DayPlaceTable label="B 路線住宿候選" columns={['日期', '旅宿', '先前參考', '查詢']} places={FULL_STAYS} />
            <p>
              <MapLink name="出雲市 旅館 個室 駐車場" />
              （第一晚優先區域搜尋）
            </p>
          </>
        }
      />
    </>
  )
}
