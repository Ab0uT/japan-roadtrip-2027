import { ExternalLink } from '../../controls/ExternalLink/ExternalLink.tsx'
import { Table } from '../../controls/Table/Table.tsx'
import { DietCard } from './DietCard.tsx'

const TERMS = [
  ['牛肉／豚肉／鶏肉', '牛／豬／雞'],
  ['豚骨／鶏ガラ', '豬骨／雞骨'],
  ['ラード／ゼラチン', '豬油／明膠'],
  ['肉エキス／だし', '肉萃取／高湯'],
  ['かつお節／煮干し', '鰹魚片／小魚乾'],
]

const REQUESTS = [
  ['不吃牛', '牛肉は食べません。', 'I do not eat beef.'],
  ['不吃豬', '豚肉、豚骨、ラードは食べません。', 'No pork, pork broth or lard.'],
  ['不吃肉但吃魚', '肉は食べませんが、魚は食べられます。', 'No meat, but fish is fine.'],
  ['純素', '肉、魚、卵、乳製品、はちみつ、動物性だしは食べません。', 'No animal products, including broth.'],
  ['共用設備', '同じ調理器具や油を使っていますか？', 'Is equipment or oil shared?'],
  ['過敏', '食物アレルギーがあります。', 'I have a food allergy.'],
]

export function Food() {
  return (
    <>
      <p>不吃肉與食物過敏不同。過敏者須確認原料及交叉接觸，不能僅依翻譯判斷。</p>
      <Table
        label="食材日文對照"
        columns={['日文', '中文']}
        rows={TERMS.map(([ja, zh]) => [
          <span key="ja" lang="ja">
            {ja}
          </span>,
          zh,
        ])}
      />
      <Table
        label="飲食需求的說法"
        columns={['需求', '日文', 'English']}
        rows={REQUESTS.map(([need, ja, en]) => [
          need,
          <span key="ja" lang="ja">
            {ja}
          </span>,
          <span key="en" lang="en">
            {en}
          </span>,
        ])}
        stack
      />
      <p>
        拉麵、咖哩、烏龍麵、飯糰均可能有隱藏動物成分。提前通知一泊二食旅館，準備備用餐廳及食品。
        <ExternalLink href="https://www.happycow.net/">HappyCow</ExternalLink>、
        <ExternalLink href="https://vegewel.com/">Vegewel</ExternalLink>。回台肉類食品檢疫請查
        <ExternalLink href="https://www.aphia.gov.tw/">防檢署</ExternalLink>，不確定就不要攜帶。
      </p>
      <h3>食材避免設定｜直接給店員看</h3>
      <p>選擇限制與原因，產生日文＋英文詢問卡；不能以卡片或自動翻譯保證食物無過敏原。</p>
      <DietCard />
      <h3>其他飲食提醒</h3>
      <p>
        魚、蛋、奶、蜂蜜、五辛等依個人素食規範選擇。蔬菜天婦羅可能共用炸油；味噌湯、蕎麥麵、烏龍麵、昆布飯糰可能含魚高湯或萃取物。若過敏而店家無法確認，選擇其他餐廳或已確認的食品。
      </p>
      <p>
        回台肉類及加工肉製品（含真空包裝）通常須依規定申報檢疫；是否准入及例外依防檢署／海關最新規定，勿自行推定包裝食品皆可攜帶。
        <ExternalLink href="https://web.customs.gov.tw/taipei/singlehtml/3130?cntId=cus2_177199_3130">
          海關肉品及泡麵說明 ↗
        </ExternalLink>
      </p>
    </>
  )
}
