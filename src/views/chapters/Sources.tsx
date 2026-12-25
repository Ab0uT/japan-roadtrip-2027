import { ExternalLink } from '../../controls/ExternalLink/ExternalLink.tsx'
import { Table } from '../../controls/Table/Table.tsx'

export function Sources() {
  return (
    <>
      <p>
        行程更新日期：2026/12/03；原資料核對日期：2026/11/29。官方資料可能更新；日期、行程、價格、旅館及保險方案為規劃候選，不代表已訂位或保證適用。
      </p>
      <Table
        label="官方資訊與出發前複核"
        columns={['主題', '來源']}
        rows={[
          [
            '航班',
            <><ExternalLink href="https://www.tigerairtw.com/zh-TW/flight-info/flight-schedule">台灣虎航時刻表 ↗</ExternalLink><br /><ExternalLink href="https://www.yonago-air.com/flight/taiwan">米子機場 ↗</ExternalLink></>,
          ],
          [
            '景點',
            <><ExternalLink href="https://karusuto.com/spot-information/akiyoshido/">秋芳洞官方 ↗</ExternalLink><br /><ExternalLink href="https://www.iwakuni-kanko.com/">岩國觀光 ↗</ExternalLink><br /><ExternalLink href="https://www.kurashiki-tabi.jp/">倉敷觀光 ↗</ExternalLink></>,
          ],
          [
            '駕照與租車',
            <><ExternalLink href="https://tpcmv.thb.gov.tw/News_Content.aspx?Create=1&n=11845&s=293562">交通部公路局監理機關 ↗</ExternalLink><br /><ExternalLink href="https://rent.toyota.co.jp/global_zh-tw/guide/insurance.html">Toyota 租車保險 ↗</ExternalLink></>,
          ],
          [
            '租車加油、還車與休息站',
            <><a href="#fuel-rules">租車公司官方規定</a><br /><a href="#fuel-airport">米子機場加油站官方資料</a><br /><a href="#fuel-rest">NEXCO 西日本 SA／PA 官方資料</a></>,
          ],
          [
            '高速道路、天氣',
            <><ExternalLink href="https://www.driveplaza.com/">NEXCO Drive Plaza ↗</ExternalLink><br /><ExternalLink href="https://www.jartic.or.jp/">JARTIC ↗</ExternalLink><br /><ExternalLink href="https://www.jma.go.jp/">日本氣象廳 ↗</ExternalLink></>,
          ],
          [
            '入境',
            <><ExternalLink href="https://www.digital.go.jp/en/policies/visit_japan_web">日本數位廳 Visit Japan Web ↗</ExternalLink><br /><ExternalLink href="https://www.vjw.digital.go.jp/">官方操作入口 ↗</ExternalLink></>,
          ],
          [
            '緊急救助',
            <><ExternalLink href="https://www.japan.travel/tw/plan/hotline/">JNTO 遊客熱線 ↗</ExternalLink><br /><ExternalLink href="https://www.mofa.gov.tw/OverseasOffice_Content.aspx?n=168&os=79&s=142&sms=87">駐大阪 ↗</ExternalLink><br /><ExternalLink href="https://www.mofa.gov.tw/OverseasOffice_Content.aspx?n=168&os=24&s=142&sms=87">駐福岡 ↗</ExternalLink></>,
          ],
          [
            '災害 App',
            <><ExternalLink href="https://www.jnto.go.jp/safety-tips/eng/app.html">Safety tips 官方 ↗</ExternalLink></>,
          ],
          [
            '食品',
            <><ExternalLink href="https://web.customs.gov.tw/taipei/singlehtml/3130?cntId=cus2_177199_3130">臺北關肉品檢疫說明 ↗</ExternalLink><br /><ExternalLink href="https://www.aphia.gov.tw/">防檢署 ↗</ExternalLink></>,
          ],
          [
            '電信方案',
            <><ExternalLink href="https://esimbibi.com/japan/">eSIM 比較（第三方，非官方） ↗</ExternalLink><br /><ExternalLink href="https://www.travelcaf.com/esim/japan">TravelCaf 方案頁 ↗</ExternalLink></>,
          ],
        ]}
      />
      <h3>使用方式與隱私</h3>
      <p>
        連線開啟本網站並加入主畫面後，全部章節、清單及試算都可離線使用。即時導航、官方網站、App 商店需要網路。瀏覽器可能清除本機儲存或限制朗讀，清單可匯出備援；沒有帳號及跨裝置同步。
      </p>
      <p>
        本網站未取得 2027/05 指定日期的機票、空房或租車實際報價，未逐段核算導航里程，也未實機驗證每款手機、App 或加油機；請以官方與現場畫面為準。
      </p>
      <p>
        道路與住宿參考來源：<ExternalLink href="https://www.w-nexco.co.jp/safety_drive/highway_rule/accident/">NEXCO 西日本緊急處理</ExternalLink>；<a href="#stay-candidates">樂天旅遊住宿候選來源</a>。住宿未完成逐則評論與傳聞查核。
      </p>
    </>
  )
}
