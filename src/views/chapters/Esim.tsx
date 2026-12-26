import { Disclosure } from '../../controls/Disclosure/Disclosure.tsx'
import { ExternalLink } from '../../controls/ExternalLink/ExternalLink.tsx'
import { LinkRow } from '../../controls/LinkRow/LinkRow.tsx'
import { Table } from '../../controls/Table/Table.tsx'

export function Esim() {
  return (
    <>
      <p>
        七天、每日 2～3GB 為建議；非強制購買。單人須自行確認可靠語音通話及備援；多人可分用不同電信網路。純數據 eSIM 不保證可打緊急電話。
      </p>
      <Table
        label="eSIM 與通訊備援"
        columns={['方案候選', '預算／人', '注意']}
        rows={[
          ['KKday、7Fly', 'NT$150～400', '核對實際網路及流量'],
          ['TravelCaf、eSIMjoy', 'NT$400～1,000', '核對機型、熱點及降速'],
          ['台灣原門號漫遊', 'NT$650～1,000以上', '語音另計，確認 VoLTE'],
        ]}
        stack
      />
      <p>
        <ExternalLink href="https://www.kkday.com/zh-tw">KKday</ExternalLink>　<ExternalLink href="https://7fly.tw/">7Fly</ExternalLink>　<ExternalLink href="https://www.travelcaf.com/">TravelCaf</ExternalLink>　<ExternalLink href="https://esimjoy.com.tw/">eSIMjoy</ExternalLink>
      </p>
      <Disclosure summary="Android 安裝">
        <p data-search="off">
          設定 → 網路和網際網路 → SIM → 新增 eSIM；依業者指示掃碼，抵日選為數據 SIM 並設定漫遊。
        </p>
      </Disclosure>
      <Disclosure summary="iOS 安裝">
        <p data-search="off">
          設定 → 行動服務 → 加入 eSIM；抵日選擇數據門號，關閉不必要的數據切換。
        </p>
      </Disclosure>
      <p>
        購買前確認電信鎖、機型、計費起點、APN、熱點、退款及重新安裝政策。勿任意刪除 eSIM。價格為規劃區間，未取得 2027 報價。
      </p>
      <h3>七天方案參考（2026/11；2027 重新核價）</h3>
      <Table
        label="七天方案參考（2026/11；2027 重新核價）"
        columns={['候選', '流量／網路', '價格參考']}
        rows={[
          ['KKday', '7 天 5GB 總量／docomo', '約 NT$129'],
          ['KKday', '7 天每日 2GB／KDDI・SoftBank，超量降速', '約 NT$174'],
          ['7Fly', '七天總量／依方案', '約 NT$150–400'],
          ['TravelCaf', 'SoftBank／IIJ docomo 等候選', '約 NT$400–600'],
          ['eSIMjoy', '依方案，確認限速與熱點', '約 NT$400–1,000'],
          ['台灣原門號漫遊', '依電信商，語音費另計', '約 NT$650–1,000 以上'],
        ]}
        stack
      />
      <p>
        價格來自方案比較或規劃區間，活動、計費日、流量、有效期限依商品頁為準，不保證 2027 有相同商品。
      </p>
      <LinkRow
        links={[
          ['https://esimbibi.com/japan/', '近期方案比較（非官方） ↗'],
          ['https://www.docomo.ne.jp/area/', 'docomo 訊號圖 ↗'],
          ['https://www.au.com/mobile/area/', 'au 訊號圖 ↗'],
          ['https://www.softbank.jp/mobile/network/area/', 'SoftBank 訊號圖 ↗'],
        ]}
      />
      <h3>連不上網路時</h3>
      <ol>
        <li>
          確認旅遊 eSIM 已啟用、數據 SIM 正確，按業者要求開啟數據漫遊。
        </li>
        <li>
          開關飛航模式、重新啟動，確認 APN、選網及剩餘流量。
        </li>
        <li>
          如業者支援，手動切換合作電信商，或切換同行者熱點。
        </li>
        <li>
          仍無法連線，保留原 eSIM，透過 Wi-Fi 聯絡客服；勿刪除後盲目重新安裝。
        </li>
      </ol>
      <p>
        原台灣 SIM 可保留用於語音及驗證碼；關閉該 SIM 的數據漫遊、避免自動數據切換，並確認語音漫遊費用與 VoLTE 支援。無語音時請人代撥，不要測試撥打 110／119。
      </p>
    </>
  )
}
