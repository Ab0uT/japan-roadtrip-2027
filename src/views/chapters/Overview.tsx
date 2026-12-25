import { ButtonLink } from '../../controls/Button/Button.tsx'
import { Notice } from '../../controls/Notice/Notice.tsx'
import { Select } from '../../controls/Select/Select.tsx'
import { setRouteMode, useRouteMode } from '../../services/routeMode.ts'
import styles from './Overview.module.css'

const FACTS = [
  ['行程', '5 天 4 夜'],
  ['出發日期', '2027/05/17'],
  ['同行人數', '1–6 人（單人優先）'],
  ['建議每人預算上限', 'A 約 NT$31,200–52,600／B 約 NT$33,300–55,900（未含購物）'],
]

const LINKS = [
  ['#prep', '開始準備'],
  ['#days', '查看行程'],
  ['#help', '求助卡'],
  ['#fuel', '加油與休息站'],
  ['#sources', '官方資料'],
]

export function Overview() {
  const mode = useRouteMode()

  return (
    <>
      <Notice>
        <strong>V5 行程模式</strong>
        <p>預設 A 島根深度漫遊；B 保留 V4 完整環狀路線。</p>
        <Select
          label="切換路線"
          options={[
            { value: 'short', label: 'A 島根精簡版' },
            { value: 'full', label: 'B 山陰山陽完整版' },
          ]}
          value={mode}
          onChange={setRouteMode}
        />
      </Notice>
      <dl className={styles.facts}>
        {FACTS.map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p>
        固定條件：米子機場同一租車門市取還、環狀路線、核心景點保留、每天留緩衝，最後一天不安排遠離機場的活動。單人優先，同行人數可調整。機票已訂
        2027/05/17–21。
      </p>
      <Notice>
        <strong>出發前最重要：</strong>
        護照及入境資格、駕駛合法證件、實際航班、住宿及還車時間、保險與緊急通訊。其他項目依經驗自行選擇。
      </Notice>
      <div className={styles.links}>
        {LINKS.map(([href, label]) => (
          <ButtonLink key={href} variant="outline" href={href}>
            {label}
          </ButtonLink>
        ))}
      </div>
      <h3>日期選擇</h3>
      <p>
        本次已訂 5/17–21，以下為原先選日參考：優先 5/17–21、5/10–14、5/24–28；4/12–16、4/19–23 可備選。4/5–9
        有機會遇櫻花但不保證；避開 4/29–5/5 黃金週及前後高峰。實際航班、空房及花況另確認。
      </p>
      <p className={styles.small}>日本時間比台灣快一小時。行程中的日本活動均為 JST；台灣接送為 UTC+8。</p>
    </>
  )
}
