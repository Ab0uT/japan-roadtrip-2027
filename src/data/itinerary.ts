/** A：島根精簡版；B：山陰山陽完整版。值是舊版儲存的內容，不可更改 */
export const ROUTE_MODES = ['short', 'full'] as const
export type RouteMode = (typeof ROUTE_MODES)[number]

interface Day {
  date: string
  weekday: string
  /** 頁首與每日行程的標題 */
  title: string
  driving: string
  stay: string
  /** 依序經過的站點，第一個是出發地 */
  stops: readonly string[]
}

interface ShortDay extends Day {
  /** 當天行程摘要 */
  summary: string
  timeframe: string
}

interface FullDay extends Day {
  schedule: readonly (readonly [time: string, activity: string])[]
}

export const SHORT_DAYS: readonly ShortDay[] = [
  {
    date: '5/17',
    weekday: '一',
    title: '米子到松江',
    driving: '約 40 分鐘',
    stay: '松江｜湯屋天神',
    stops: ['米子鬼太郎空港', '松江城', '松江市'],
    summary: '米子機場→松江城→堀川遊覽船→松江',
    timeframe: '12:00 抵達，入境時確認護照有入境章；13:30 取車；下午松江城、堀川遊覽船；傍晚車停鄰近投幣停車場後步行入住、泡湯。玉造溫泉留到 5/20。',
  },
  {
    date: '5/18',
    weekday: '二',
    title: '松江到出雲',
    driving: '1.5–2 小時',
    stay: '出雲｜出雲站前超級飯店',
    stops: ['松江市', '出雲大社', '稲佐の浜', '日御碕神社', '出雲市'],
    summary: '出雲大社→稻佐之濱→日御碕神社',
    timeframe: '09:00 出發；10:00 出雲大社；11:30 午餐並逛神門通（多數店家 17:00 關門）；13:00 稻佐之濱；14:00 日御碕神社；燈塔選用。',
  },
  {
    date: '5/19',
    weekday: '三',
    title: '出雲周邊',
    driving: '約 3 小時',
    stay: '出雲連住｜出雲站前超級飯店',
    stops: ['出雲市', '道の駅キララ多伎', '石見銀山大森', '出雲市'],
    summary: '多伎海岸→大田→石見銀山或溫泉津',
    timeframe: '08:00 前出發；海景咖啡；午餐；大森老街與溫泉津擇一。龍源寺間歩自 2026/12/06 起公開中止，重開日期未定（2026/12/22 查核）；大久保間歩 5/19（週三）沒有導覽。未重開時以大森町並、清水谷精煉所遺跡、世界遺產中心為主。長濱神社或須佐神社為替代選項。 可直接改為多伎海岸發呆 1–2 小時，省略其他景點。',
  },
  {
    date: '5/20',
    weekday: '四',
    title: '出雲到玉造溫泉',
    driving: '1.5–2 小時',
    stay: '玉造溫泉｜玉造長生閣',
    stops: ['出雲市', '八重垣神社', '神魂神社', '松江市', '玉造温泉'],
    summary: '八重垣神社→神魂神社→松江→玉造溫泉',
    timeframe: '09:00 退房；上午神社；下午松江、AEON 採購；17:00–18:00 在松江吃晚餐；19:00 前到玉造入住（最晚入住時間以訂房確認信為準）；晚上足湯、玉湯川散步。熊野大社或佐太神社擇一替代。 岸公園或 Green Park 擇一休息。',
  },
  {
    date: '5/21',
    weekday: '五',
    title: '玉造溫泉到米子',
    driving: '約 2 小時',
    stay: '返台',
    stops: ['玉造温泉', '美保神社', '米子鬼太郎空港'],
    summary: '玉造溫泉→美保神社→米子機場',
    timeframe: '08:30 退房；約 10:00 神社（車程估算，以導航為準）；港町散步；燈塔選用；13:30 回機場周邊；14:30 加油；15:00 還車；17:50 IT725（已訂）。',
  },
]

export const FULL_DAYS: readonly FullDay[] = [
  {
    date: '5/17',
    weekday: '一',
    title: '玉造溫泉・神社',
    driving: '2–3 小時',
    stay: '出雲／多伎／大田',
    stops: ['米子鬼太郎空港', '玉作湯神社', '出雲大社', '出雲市'],
    schedule: [
      ['02:30', '員林出發（交通待定）'],
      ['05:30', '桃園機場報到'],
      ['08:35–12:00', 'IT724 已訂航班（台灣起飛／日本抵達當地時間）'],
      ['13:30', '租車、用餐、適應右駕'],
      ['14:30–15:45', '玉造溫泉、玉作湯神社、足湯；週一ゆ～ゆ目前休館'],
      ['16:45–17:30', '出雲大社；社務所時間另確認'],
      ['17:40–18:00', '稻佐之濱（選用）'],
      ['19:00 前後', '入住；疲勞則選出雲，不勉強到大田'],
    ],
  },
  {
    date: '5/18',
    weekday: '二',
    title: '日本海海岸漫遊',
    driving: '3–4 小時',
    stay: '萩市',
    stops: ['出雲市', '道の駅ゆうひパーク浜田', '道の駅ゆうひパーク三隅', '萩市'],
    schedule: [
      ['08:30', '早餐退房；若出雲大社未訪則先參拜並減少後續停留'],
      ['09:00–12:30', 'キララ多伎（只順路停）、溫泉津老街（選用）'],
      ['12:30', 'ゆうひパーク浜田午餐'],
      ['14:00', 'ゆうひパーク三隅海景、鐵道'],
      ['15:30', '益田視油量補油'],
      ['17:00–18:00', '萩入住；只選2–3個休息點'],
    ],
  },
  {
    date: '5/19',
    weekday: '三',
    title: '地方神社・恢復日',
    driving: '2–3 小時',
    stay: '周南市',
    stops: ['萩市', '松陰神社', '玉祖神社', '周南市'],
    schedule: [
      ['09:00–10:00', '松陰神社、松下村塾'],
      ['10:00–12:00', '往防府、午餐'],
      ['13:00–13:45', '玉祖神社'],
      ['14:00–15:00', '防府天滿宮（選用）'],
      ['16:00', '周南入住、休息'],
      ['17:00', '超市、藥妝；秋芳洞為替代而非追加'],
    ],
  },
  {
    date: '5/20',
    weekday: '四',
    title: '速谷神社・採購',
    driving: '3–4 小時',
    stay: '倉敷站周邊',
    stops: ['周南市', '速谷神社', '倉敷市'],
    schedule: [
      ['09:00', '周南出發'],
      ['10:30–11:15', '速谷神社'],
      ['12:30', '小谷 SA 上行午餐'],
      ['14:00', '福山 SA 上行（視體力）'],
      ['15:30–16:00', '倉敷入住休息'],
      ['17:00–19:30', '三井 OUTLET＋Ario 或 AEON MALL 擇一，疲勞可取消'],
      ['20:00', '整理行李'],
    ],
  },
  {
    date: '5/21',
    weekday: '五',
    title: '倉敷・返台',
    driving: '2.5–3 小時',
    stay: '返回台灣',
    stops: ['倉敷市', '米子鬼太郎空港'],
    schedule: [
      ['08:30–09:15', '阿智神社'],
      ['09:15–10:15', '美觀地區散步'],
      ['10:30', '最遲出發；延誤即取消晨間景點'],
      ['11:30–12:30', '高梁或蒜山高原 SA 下行擇一'],
      ['14:00', '米子機場周邊'],
      ['14:30', '指定／認可加油站滿油'],
      ['15:00', '目標完成還車'],
      ['17:50–19:45', 'IT725 已訂航班（日本起飛／台灣抵達當地時間）'],
      ['22:30–00:00', '預估返家'],
    ],
  },
]

export const DAYS: Record<RouteMode, readonly Day[]> = { short: SHORT_DAYS, full: FULL_DAYS }

/** Google 地圖的開車導航，依序經過所有站點。 */
export function navigationUrl(stops: readonly string[]) {
  const places = stops.map((stop) => `${stop} 日本`)
  const params = new URLSearchParams({ api: '1', origin: places[0], destination: places.at(-1)! })
  if (places.length > 2) params.set('waypoints', places.slice(1, -1).join('|'))
  params.set('travelmode', 'driving')
  return `https://www.google.com/maps/dir/?${params}`
}
