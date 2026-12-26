import { ExternalLink } from '../../controls/ExternalLink/ExternalLink.tsx'
import { Table } from '../../controls/Table/Table.tsx'
import { AppDownloads } from './AppDownloads.tsx'

export function Apps() {
  return (
    <>
      <AppDownloads />
      <p>
        iOS 可用 Apple 地圖及翻譯替代。<ExternalLink href="https://www.vjw.digital.go.jp/">Visit Japan Web</ExternalLink> 為官方網頁，不需下載 App。<ExternalLink href="https://www.jartic.or.jp/">道路資訊</ExternalLink>、<ExternalLink href="https://www.jma.go.jp/">氣象廳</ExternalLink>、<ExternalLink href="https://tabelog.com/">食べログ</ExternalLink> 可直接瀏覽。商店地區及版本限制出發前確認。
      </p>
      <h3>其他工具（有需要再下載）</h3>
      <Table
        label="其他工具（有需要再下載）"
        columns={['服務', 'Android／iOS', '用途']}
        rows={[
          ['Apple 地圖、Apple 翻譯', 'iOS 內建／依地區', '熟悉的工具可替代，不必重複下載'],
          ['LINE', 'Android／iOS', '團體聯絡、位置分享'],
          ['食べログ', '網頁優先', '餐廳評價及營業時間'],
          ['HappyCow', '網頁／App', '素食搜尋，條件建議'],
          ['外交部旅外安全指南', '官方網站／App', '出國登錄與急難聯絡，選用'],
        ]}
        stack
      />
      <p>
        <ExternalLink href="https://www.jnto.go.jp/safety-tips/eng/app.html">Safety tips 官方雙平台下載 ↗</ExternalLink>　<ExternalLink href="https://www.digital.go.jp/en/policies/visit_japan_web">Visit Japan Web 官方說明 ↗</ExternalLink>　<ExternalLink href="https://www.boca.gov.tw/">領事事務局 ↗</ExternalLink>
      </p>
      <h3>手機離線準備</h3>
      <p>
        下載山陰、山陽離線地圖，測試離線搜尋住宿；下載翻譯語言包（功能依平台）；儲存 QR Code、租車及訂房憑證、保險救援電話。備用手機與車用充電器由團體分工。離線地圖不一定含即時交通或全功能。
      </p>
      <p>本站的「日語朗讀」使用手機系統的語音，與翻譯 App 的語言包無關。出發前請先準備日語語音並試聽：</p>
      <ul>
        <li>
          <strong>Android：</strong>
          「設定」→「無障礙設定」→「文字轉語音輸出」→「安裝語音資料」，選擇日文。
        </li>
        <li>
          <strong>iPhone：</strong>
          「設定」→「輔助使用」→「語音內容」，開啟「朗讀所選範圍」後點「聲音」，選擇日文並下載。下載的聲音不一定會提供給網頁使用，以試聽結果為準。
        </li>
        <li>
          <strong>試聽：</strong>
          開啟飛航模式，到「實用日語」任選一句按「日語朗讀」。沒有聲音時，請直接展示文字卡。
        </li>
      </ul>
      <p>設定名稱依機型及系統版本不同。</p>
      <h3>加入主畫面</h3>
      <p>
        網站部署於 HTTPS 後，Android Chrome 可使用「加入主畫面」或安裝選項，iOS Safari 由分享選單加入主畫面；是否可安裝取決於裝置、瀏覽器及部署。請先連線開啟一次，完成後即可離線使用。
      </p>
    </>
  )
}
