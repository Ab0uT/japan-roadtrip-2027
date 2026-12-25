import { Disclosure } from '../../controls/Disclosure/Disclosure.tsx'

export function Machines() {
  return (
    <>
      <Disclosure summary="停車場">
        <ol>
          <li>
            入口取 駐車券（停車券）或車牌辨識。
          </li>
          <li>
            離場前在 事前精算機 插券或輸入車牌、付款。
          </li>
          <li>
            確認地面鎖板降下，依期限離場；注意 最大料金 的適用條件。
          </li>
        </ol>
      </Disclosure>
      <Disclosure summary="餐券機">
        <ol>
          <li>
            券売機：選語言、餐點、數量。
          </li>
          <li>
            投入現金或刷卡，取 食券 及找零，交給店員。
          </li>
          <li>
            売り切れ＝售罄；取消＝取消。
          </li>
        </ol>
      </Disclosure>
      <Disclosure summary="便利商店自助結帳">
        <ol>
          <li>
            掃條碼或由店員掃描。
          </li>
          <li>
            選支付方式，現金投入指定槽或刷卡。
          </li>
          <li>
            取 レシート（收據），購物袋可能收費。
          </li>
        </ol>
      </Disclosure>
      <Disclosure summary="洗衣／烘衣">
        <ol>
          <li>
            洗濯＝洗衣；乾燥＝烘乾；洗剤自動投入＝自動加洗劑。
          </li>
          <li>
            確認容量、衣物標籤與時間，付款後按 スタート。
          </li>
        </ol>
      </Disclosure>
      <Disclosure summary="免治馬桶">
        <ol>
          <li>
            おしり＝臀部清洗；ビデ＝女性清洗；止＝停止。
          </li>
          <li>
            流す／大／小＝沖水；衛生用品不要丟入馬桶。
          </li>
        </ol>
      </Disclosure>
      <Disclosure summary="旅館自助入住">
        <ol>
          <li>
            チェックイン＝入住；予約番号＝訂位號碼；パスポート＝護照。
          </li>
          <li>
            輸入預約資訊，掃護照、精算（結帳）、取房卡。
          </li>
        </ol>
      </Disclosure>
    </>
  )
}
