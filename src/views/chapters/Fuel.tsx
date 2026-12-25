import { ExternalLink } from '../../controls/ExternalLink/ExternalLink.tsx'
import { LinkRow } from '../../controls/LinkRow/LinkRow.tsx'
import { Notice } from '../../controls/Notice/Notice.tsx'
import { Table } from '../../controls/Table/Table.tsx'
import { placeUrl } from '../../utils/googleMaps.ts'
import styles from './chapter.module.css'
import { FuelTypes } from './FuelTypes.tsx'
import { RouteDetails } from './RouteDetails.tsx'

export function Fuel() {
  return (
    <>
      <Notice>
        <strong>核心原則｜途中補油與還車指定加油不同</strong>
        <p>
          一般租車並非全程只能在租車地區加油。需要時可沿途補油；最後一次滿油須符合還車門市的地點、收據及合約要求。若門市另有指定加油站，依其規定；不為了追求一桶油而冒險。
        </p>
      </Notice>
      <LinkRow
        links={[
          ['#fuel-rules', '租車加油規定'],
          ['#fuel-plan', '每日補油'],
          ['#fuel-airport', '米子還車加油'],
          ['#fuel-rest', 'SA／PA 休息站'],
          ['#fuel-michi', '道之驛'],
          ['#fuel-self', '自助加油操作'],
        ]}
      />
      <h3 id="fuel-rules">租車加油規定｜指定地區與滿油還車</h3>
      <Table
        label="租車加油規定｜指定地區與滿油還車"
        columns={['租車公司', '還車規定（參考）', '官方說明']}
        rows={[
          [
            'Toyota',
            '還車前在門市附近加滿；部分油電車可選燃費精算，先確認適用與費率。',
            <><ExternalLink href="https://www.rent.toyota.co.jp/static/guide/return/">還車 ↗</ExternalLink> / <ExternalLink href="https://rent.toyota.co.jp/static/guide/return/fuel.html">燃油精算 ↗</ExternalLink></>,
          ],
          [
            'Nippon',
            '還車門市附近加滿並出示加油收據；未滿油可能按里程或油量收費。',
            <><ExternalLink href="https://www.nipponrentacar.co.jp/guide/beginner.html">官方 ↗</ExternalLink></>,
          ],
          [
            'ORIX',
            '途中依需求加油；還車前於附近加滿，保留加油明細。',
            <><ExternalLink href="https://car.orix.co.jp/userguide/flow.html">官方 ↗</ExternalLink></>,
          ],
        ]}
        stack
      />
      <p>
        取車必問：油種、途中加油限制、最後加油站或指定範圍、收據、未滿油精算方式。保留每張加油收據；不把候選加油站視為門市已核准。
      </p>
      <p lang="ja" className={styles.phrase}>
        旅行中はどこのガソリンスタンドで給油してもいいですか？
      </p>
      <p>
        旅途中可以在任何加油站加油嗎？
        <br />
        Can I refuel at any gas station during the trip?
      </p>
      <p lang="ja" className={styles.phrase}>
        返却前に指定のガソリンスタンドで給油する必要がありますか？
      </p>
      <p>
        還車前必須在指定加油站加油嗎？
        <br />
        Do I need to refuel at a designated gas station before returning the car?
      </p>
      <h3 id="fuel-plan">每日補油與一桶油續航參考</h3>
      <RouteDetails
        shortSummary="A｜精簡路線"
        fullSummary="B｜完整路線參考"
        short={
          <>
            <p>
              精簡版約350–500公里；滿油出發，半桶開始確認補油點，必要時在出雲／大田／松江補油。最後在米子門市認可加油站加滿。不可強求一桶油。
            </p>
            <Table
              label="每日補油與一桶油續航參考，A 路線"
              columns={['休息候選', '用途']}
              rows={[
                ['道の駅キララ多伎', <>海景、廁所、輕食 <ExternalLink href={placeUrl('道の駅キララ多伎 日本')}>地圖／評論 ↗</ExternalLink></>],
                ['道の駅ロード銀山', <>大田途中休息 <ExternalLink href={placeUrl('道の駅ロード銀山 日本')}>地圖／評論 ↗</ExternalLink></>],
                ['松江／出雲市區', <>補給及加油 <ExternalLink href={placeUrl('出雲市 ガソリンスタンド 日本')}>地圖／評論 ↗</ExternalLink></>],
              ]}
            />
          </>
        }
        full={
          <>
            <p>
              新版全程里程尚未逐段核算；舊版750–900公里僅供歷史參考。安全續航 ≈ 油箱容量（L）× 實際平均油耗（km/L）× 0.75（預留約 25%）。例如 40 L、20 km/L，理論 800 km，保守約 600 km；仍需途中補油。這是規劃示例，不是實際車型數據或保證續航。
            </p>
            <Table
              label="每日補油與一桶油續航參考，B 路線"
              columns={['日期', '路段與補油建議']}
              rows={[
                ['Day 1', '米子取車 → 玉造溫泉 → 出雲／大田：確認滿油、油種及合約。'],
                ['Day 2', '出雲 → 濱田 → 益田 → 萩：長途，油量接近半桶時開始確認沿路加油站；視需要補油。'],
                ['Day 3', '萩 → 防府 → 周南：出發前確認油量；如走山陽道，可考慮佐波川 SA 上行。'],
                ['Day 4', '周南 → 速谷神社 → 倉敷：小谷或福山 SA 上行，擇一休息，必要時加油。'],
                ['Day 5', '倉敷 → 米子：高梁或蒜山高原 SA 下行可休息及緊急補油，最後在還車門市指定／認可的加油站加滿。'],
              ]}
            />
            <p>
              山區與高速路段不要等亮油燈才補油；不把一次中途補油當成固定上限。加油次數不會改變同一行程的耗油量，油費另依實際油耗與油價。
            </p>
          </>
        }
      />
      <h3 id="fuel-airport">米子機場｜還車前滿油加油站（候選）</h3>
      <Table
        label="米子機場｜還車前滿油加油站（候選）"
        columns={['米子機場附近候選', '給油時間／方式', '查詢']}
        rows={[
          [
            <>三光エナジーサービス 米子鬼太郎空港給油所<br />境港市小篠津町20<br />0859-45-0730</>,
            '08:00–19:00／人工',
            <><ExternalLink href={placeUrl('三光エナジーサービス 米子鬼太郎空港給油所 鳥取県境港市小篠津町20')}>地圖 ↗</ExternalLink> / <ExternalLink href="https://www.sanko-es-kitaross.com/contact">官方 ↗</ExternalLink></>,
          ],
          [
            <>JA-SS 中浜<br />境港市佐斐神町30-4<br />0859-45-0389</>,
            '07:00–20:00／自助',
            <><ExternalLink href={placeUrl('JA-SS 中浜 鳥取県境港市佐斐神町30-4')}>地圖 ↗</ExternalLink> / <ExternalLink href="https://seibu-jaservice.com/jass/nakahama.html">官方 ↗</ExternalLink></>,
          ],
        ]}
        stack
      />
      <p>
        最後一天 10:00 前離開倉敷，14:00 前抵達米子周邊，目標 14:45 完成加油、還車與接駁。選站以實際租車門市要求為準；若候選站未獲認可、休業或無法付款，先聯絡門市確認替代方式。
      </p>
      <h3 id="fuel-rest">高速公路休息站 SA／PA｜沿途補給</h3>
      <p>
        SA 通常有餐飲、商店及較完整設施；PA 以短暫休息為主，並非所有 SA／PA 都有加油站。以下是依目前行程及可能使用的高速公路方向整理的候選；以實際導航路線為準，勿為進入反方向服務區違規迴轉。每 90–120 分鐘視體力休息約 15–20 分，不強制全部停靠。
      </p>
      <Table
        label="高速公路休息站 SA／PA｜沿途補給"
        columns={['日期／休息站', '行車方向', '加油時間／方式', '查詢']}
        rows={[
          [
            <>Day 3<br />佐波川 SA 上り</>,
            '山陽道・廣島方向',
            '24 小時／人工',
            <><ExternalLink href={placeUrl('佐波川 サービスエリア 上り')}>地圖 ↗</ExternalLink> / <ExternalLink href="https://www.w-holdings.co.jp/sapa/10410/facility/">官方 ↗</ExternalLink></>,
          ],
          [
            <>Day 4<br />小谷 SA 上り</>,
            '山陽道・岡山方向',
            '24 小時／自助',
            <><ExternalLink href={placeUrl('小谷 サービスエリア 上り')}>地圖 ↗</ExternalLink> / <ExternalLink href="https://www.w-holdings.co.jp/sapa/10270/facility/">官方 ↗</ExternalLink></>,
          ],
          [
            <>Day 4<br />福山 SA 上り</>,
            '山陽道・岡山方向',
            '24 小時／小客車自助',
            <><ExternalLink href={placeUrl('福山 サービスエリア 上り')}>地圖 ↗</ExternalLink> / <ExternalLink href="https://www.w-holdings.co.jp/sapa/10210/facility/">官方 ↗</ExternalLink></>,
          ],
          [
            <>Day 5<br />高梁 SA 下り</>,
            '岡山道・米子方向',
            '08:00–19:00／自助',
            <><ExternalLink href={placeUrl('高梁 サービスエリア 下り')}>地圖 ↗</ExternalLink> / <ExternalLink href="https://www.w-holdings.co.jp/sapa/14040/facility/">官方 ↗</ExternalLink></>,
          ],
          [
            <>Day 5<br />蒜山高原 SA 下り</>,
            '米子道・米子方向',
            '07:00–20:00／人工',
            <><ExternalLink href={placeUrl('蒜山高原 サービスエリア 下り')}>地圖 ↗</ExternalLink> / <ExternalLink href="https://www.w-holdings.co.jp/sapa/15040/facility/">官方 ↗</ExternalLink></>,
          ],
        ]}
        stack
      />
      <h3 id="fuel-michi">山陰沿海道之驛｜Day 2 休息候選</h3>
      <p>
        國道沿途的道の駅適合上廁所、餐飲、地方商品及看海，不等同高速公路 SA；不可假設有加油服務。
      </p>
      <Table
        label="山陰沿海道之驛｜Day 2 休息候選"
        columns={['Day 2 道之驛', '停留參考', '查詢']}
        rows={[
          ['キララ多伎（出雲）', '海景、短暫休息 20–30 分', <><ExternalLink href={placeUrl('道の駅 キララ多伎')}>地圖 ↗</ExternalLink></>],
          ['ゆうひパーク浜田（濱田）', '午餐、休息 30–60 分', <><ExternalLink href={placeUrl('道の駅 ゆうひパーク浜田')}>地圖 ↗</ExternalLink></>],
          ['ゆとりパークたまがわ（萩）', '廁所、短暫休息 15–20 分', <><ExternalLink href={placeUrl('道の駅 ゆとりパークたまがわ')}>地圖 ↗</ExternalLink></>],
        ]}
        stack
      />
      <p>
        即時查詢（需網路）：<ExternalLink href="https://www.w-holdings.co.jp/">NEXCO 西日本 SA／PA ↗</ExternalLink>　<ExternalLink href="https://www.jartic.or.jp/">JARTIC 路況 ↗</ExternalLink>　<ExternalLink href="https://gogo.gs/">gogo.gs 加油站及油價（第三方） ↗</ExternalLink>
      </p>
      <p className={styles.small}>
        租車政策與表列加油時間核對：2026/11/29；營業時間、設施、道路與合約可能變動，2027 年出發前再確認。所有站點皆為參考，不代表實際門市指定或即時營業。
      </p>
      <h3 id="fuel-self">自助加油操作</h3>
      <p>
        畫面文字示意，設備順序依品牌不同。
      </p>
      <ol>
        <li>
          停車熄火、拉手煞車，確認油箱方向，禁止吸菸。
        </li>
        <li>
          選 セルフ（自助）、現金 或 クレジットカード（信用卡）。
        </li>
        <li>
          選擇租車指定油種：
          <FuelTypes />
          顏色為日本常見標示，仍以文字與合約為準。
        </li>
        <li>
          選 満タン（加滿）、数量指定（公升）、金額指定（金額）。
        </li>
        <li>
          觸摸 静電気除去シート（除靜電板），開油箱蓋，正確油槍插到底加油。
        </li>
        <li>
          自動停止後勿硬補，掛回油槍，鎖好油箱蓋。
        </li>
        <li>
          取 レシート（收據）；若須找零，到 お釣り精算機 依指示掃條碼。
        </li>
      </ol>
      <Notice>
        軽自動車（輕型車）不代表使用軽油（柴油）。加錯油不要發動，通知租車公司。還車前依合約加滿並保存收據。
      </Notice>
      <p>
        <span lang="ja">すみません、給油を手伝ってください。</span> 不好意思，請協助加油。
      </p>
    </>
  )
}
