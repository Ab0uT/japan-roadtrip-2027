import { ExternalLink } from '../../controls/ExternalLink/ExternalLink.tsx'
import { Notice } from '../../controls/Notice/Notice.tsx'
import { Table } from '../../controls/Table/Table.tsx'
import { HelpCard } from './HelpCard.tsx'
import { PersonalContacts } from './PersonalContacts.tsx'
import styles from './chapter.module.css'

const EMERGENCY_CALLS = [
  ['119', '救護車／消防'],
  ['110', '警察／交通事故'],
  ['118', '海上救援'],
]

export function Help() {
  return (
    <>
      <Notice tone="danger">
        <strong>有立即危險時：</strong>
        先確保自己與現場安全，受傷、急病或火災撥 119；事故、犯罪撥 110。語言不通仍可求助，說出地址、地標及所需語言。
      </Notice>
      <div className={styles.calls}>
        {EMERGENCY_CALLS.map(([number, use]) => (
          <a key={number} href={`tel:${number}`}>
            <strong>{number}</strong>
            <span>{use}</span>
          </a>
        ))}
      </div>
      <p className={styles.small}>按下開啟撥號介面（依裝置支援），不應自動撥號。請勿試撥緊急電話。</p>
      <h3>中文協助與台灣急難聯繫</h3>
      <Table
        label="中文協助與台灣急難聯繫"
        columns={['單位', '境內撥號／備註']}
        rows={[
          [
            'JNTO 遊客熱線',
            <>
              <a href="tel:05038162787">050-3816-2787</a>
              <br />
              24 小時中英韓語，諮詢及協助，非救護派遣或保證三方口譯。
            </>,
          ],
          [
            '台灣駐大阪辦事處',
            <>
              <a href="tel:+819087944568">090-8794-4568</a>
              <br />
              鳥取、島根、岡山、廣島等地重大急難事件。
            </>,
          ],
          [
            '台灣駐福岡辦事處',
            <>
              <a href="tel:+819019229740">090-1922-9740</a>
              <br />
              山口縣等地重大急難事件。
            </>,
          ],
        ]}
      />
      <p>
        外國門號可依情況使用 +81 國際格式（去掉開頭 0），須具通話能力。駐外館處僅限急難用途，先聯絡當地救護與警方。
        <ExternalLink href="https://www.japan.travel/tw/plan/hotline/">JNTO ↗</ExternalLink>　
        <ExternalLink href="https://www.mofa.gov.tw/OverseasOffice_Content.aspx?n=168&os=79&s=142&sms=87">大阪 ↗</ExternalLink>　
        <ExternalLink href="https://www.mofa.gov.tw/OverseasOffice_Content.aspx?n=168&os=24&s=142&sms=87">福岡 ↗</ExternalLink>
      </p>
      <h3>沒有語音、網路或語言能力</h3>
      <Table
        label="沒有語音、網路或語言能力"
        columns={['情境', '處理方式']}
        rows={[
          ['有電話但不會日語', '直接撥 119／110，說 Mandarin / 中国語，口譯依地區支援。'],
          ['純數據 eSIM／無法撥號', '請同行者、旅館或店家代撥；不能假設純數據 eSIM 支援緊急電話。'],
          ['只有電話訊號', '嘗試緊急電話，提供路名、地標、交流道或里程標示。'],
          ['完全沒訊號', '在安全前提下請附近人員或移動到可求助處；傷者不宜隨意搬動。'],
          ['手機無電或無法說話', '請人代撥、展示離線大字求助卡。'],
        ]}
      />
      <h3>大字求助卡（選情境即可展示）</h3>
      <HelpCard />
      <p className={styles.small}>
        語音依裝置與語音包支援，不能保證離線；文字卡不依賴語音。SOS／衛星求救依機型及地區，不作唯一備援。
      </p>
      <h3>事故時的順序</h3>
      <ol>
        <li>停車、開警示燈；高速公路故障先在安全前提下撤到護欄外。</li>
        <li>有人受傷優先 119，交通事故即使輕微仍報警 110。</li>
        <li>聯絡租車與保險公司；勿私下和解。</li>
        <li>安全時記錄事故位置、車損及對方資料，依警方與租車公司指示。</li>
      </ol>
      <h3>個人緊急資料（自行選填）</h3>
      <p>資料僅存在本機瀏覽器，勿在共用裝置保存敏感資訊；此處不要求護照或保單完整號碼。</p>
      <PersonalContacts />
      <p>
        醫療資訊卡可另使用手機內建 Android 緊急資訊或 iPhone 醫療卡；如有過敏、慢性病或常用藥，依個人意願保存及提供救援者。
      </p>
      <p>
        <ExternalLink href="https://www.jnto.go.jp/emergency/chc/mi_guide.html">日本外語醫療資訊 ↗</ExternalLink>　
        <ExternalLink href="https://www.boca.gov.tw/cp-88-245-94c13-1.html">外交部急難救助 ↗</ExternalLink>
      </p>
    </>
  )
}
