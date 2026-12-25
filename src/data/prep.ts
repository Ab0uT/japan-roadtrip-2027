export type PrepLevel = 'legal' | 'group' | 'conditional' | 'recommended' | 'optional'
export type PrepRole = 'all' | 'passenger' | 'driver' | 'group'
export type PrepStatus =
  | '尚未準備'
  | '準備中'
  | '已完成'
  | '已具備'
  | '已有替代方案'
  | '不適用'
  | '自行略過'
  | '待確認'

export interface PrepItem {
  /** 對應本機儲存的鍵 `prep-<id>`，不可更改 */
  id: number
  level: PrepLevel
  role: Exclude<PrepRole, 'passenger'>
  /** 單人模式不需要 */
  multiOnly?: boolean
  /** 顯示的適用對象，省略時依 `role` */
  owner?: string
  /** 狀態選項不含「不適用」 */
  noNotApplicable?: boolean
  title: string
  description: string
  /** 接在說明之後的站內連結 */
  link?: { href: string; label: string }
}

export interface PrepStage {
  title: string
  items: readonly PrepItem[]
}

export const LEVEL_LABELS: Record<PrepLevel, string> = {
  legal: '法規必要',
  group: '本團必要',
  conditional: '條件必要',
  recommended: '建議',
  optional: '選用',
}

export const OWNER_LABELS: Record<PrepItem['role'], string> = {
  all: '每位旅客',
  driver: '駕駛者',
  group: '團體負責人',
}

/** 各級別可選的狀態，第一個是預設值。法規與本團必要事項不能略過 */
export const LEVEL_STATUSES: Record<PrepLevel, readonly PrepStatus[]> = {
  legal: ['尚未準備', '準備中', '已完成', '已具備', '待確認'],
  group: ['尚未準備', '準備中', '已完成', '已具備', '已有替代方案', '待確認'],
  conditional: ['尚未準備', '準備中', '已完成', '已具備', '已有替代方案', '不適用', '待確認'],
  recommended: ['尚未準備', '準備中', '已完成', '已具備', '已有替代方案', '不適用', '自行略過', '待確認'],
  optional: ['尚未準備', '準備中', '已完成', '已具備', '已有替代方案', '不適用', '自行略過', '待確認'],
}

export const PREP_STAGES: readonly PrepStage[] = [
  {
    title: '2–3 個月前',
    items: [
      { id: 0, level: 'legal', role: 'all', title: '有效護照及入境資格', description: '入境必須符合當時規定；護照效期及身分個別核對。' },
      { id: 1, level: 'group', role: 'group', title: '確認旅遊人數、預算及機票', description: '本團行程成立條件，確認行李與退改票。' },
      { id: 2, level: 'group', role: 'group', title: '預訂四晚住宿及停車', description: '本次路線需逐晚安排，確認取消政策及晚餐時段。' },
      { id: 3, level: 'group', role: 'group', title: '米子同店租還、環狀路線', description: '本團固定規範；確認營業時間及還車接駁。' },
      { id: 4, level: 'conditional', role: 'driver', title: '台灣有效駕照正本、認可日文譯本及護照', description: '台灣駕照持有人實際在日駕駛的證件要求；國際駕照不能替代。' },
      { id: 5, level: 'group', role: 'driver', title: '確認免責、NOC、道路救援', description: '本團租車保障規範，非日本法律強制。' },
      { id: 6, level: 'recommended', role: 'driver', multiOnly: true, title: '確認至少兩名合格駕駛可輪替', description: '單一駕駛也可，但必須更充分休息。' },
    ],
  },
  {
    title: '2–4 週前',
    items: [
      { id: 7, level: 'group', role: 'all', title: '個人海外旅遊保險', description: '本團保障規範；確認醫療、救援與離家返家期間。' },
      { id: 8, level: 'group', role: 'group', title: '確認桃機來回接送或替代方式', description: '凌晨班機需有可行交通計畫。' },
      { id: 9, level: 'group', role: 'group', title: '確認本人／全團有可靠語音求助方式', description: '避免所有人僅有數據 eSIM，確認漫遊與備援。' },
      { id: 10, level: 'recommended', role: 'all', title: '準備日圓現金、信用卡', description: '小店可能只收現金；確認海外交易及提款。' },
      { id: 11, level: 'recommended', role: 'driver', title: '租借 ETC 卡', description: '車機不等於卡，無卡可走一般車道。' },
      { id: 12, level: 'conditional', role: 'all', title: '確認個人飲食、過敏及醫療需求', description: '有飲食限制者適用，提前告知一泊二食旅館。' },
      { id: 13, level: 'optional', role: 'all', title: '選擇 eSIM、實體 SIM 或原門號漫遊', description: '只要具備適合自己的通訊方式，不強制 eSIM。' },
      { id: 33, level: 'recommended', role: 'driver', title: '汽車手機支架及12V車充', description: '全團建議自備可拆卸支架及適用充電線；有可靠替代導航可略過。' },
    ],
  },
  {
    title: '3–7 天前',
    items: [
      { id: 14, level: 'recommended', role: 'all', title: 'Visit Japan Web 入境資料', description: '非強制，依官方可行替代方式辦理。' },
      { id: 15, level: 'recommended', role: 'all', title: '下載必要 App、離線地圖與翻譯', description: '已有替代工具或熟悉當地語言者可略過。' },
      { id: 16, level: 'group', role: 'all', title: '保存救援電話、保單與聯絡方式', description: '本團安全資訊，另保存紙本或截圖備援。' },
      { id: 17, level: 'group', role: 'group', title: '確認住宿地址、租車預約與航班', description: '保存資料；單人可與可信親友分享大致行程。' },
      { id: 18, level: 'recommended', role: 'group', title: '查天氣、道路管制、景點營業時間', description: '提前準備雨天或臨時關閉的替代方案。' },
      { id: 19, level: 'recommended', role: 'all', title: '準備離線求助卡、緊急聯絡人', description: '熟悉日文者可自行決定準備程度。' },
      { id: 20, level: 'optional', role: 'all', title: '外交部出國登錄、旅外安全指南', description: '自願服務，可增加聯繫便利。' },
      { id: 35, level: 'recommended', role: 'driver', title: '每日道路施工、路況及天氣', description: '出發前及旅途中每日確認 JARTIC、NEXCO，設定休息與備援路線。' },
    ],
  },
  {
    title: '出發前一天',
    items: [
      { id: 21, level: 'group', role: 'all', title: '再次確認證件、集合時間及班機', description: '航班變動、提早抵達機場。' },
      { id: 22, level: 'conditional', role: 'all', title: '確認航空行李及行動電源規範', description: '攜帶行動電源或特殊物品時依航空規定。' },
      { id: 23, level: 'recommended', role: 'all', title: '充電、備用線、重要文件離線截圖', description: '避免沒有網路或電量不足。' },
      { id: 24, level: 'recommended', role: 'all', title: '薄外套、雨具、防滑鞋、常用藥', description: '依春季天氣及個人需要選擇。' },
      { id: 25, level: 'recommended', role: 'driver', title: '提早休息、避免疲勞駕駛', description: '凌晨離家，第一天不安排長途自駕。' },
    ],
  },
  {
    title: '取車時',
    items: [
      { id: 26, level: 'conditional', role: 'driver', title: '登記所有實際駕駛者', description: '符合租車契約，未登記可能不賠。' },
      { id: 27, level: 'group', role: 'driver', title: '確認油種、車況、救援電話與還車地點', description: '取車拍照，熟悉燈光、雨刷、手煞車；確認途中加油限制、還車前指定加油站、收據及燃油精算。', link: { href: '#fuel-rules', label: '加油規定參考' } },
      { id: 28, level: 'recommended', role: 'driver', title: '確認 ETC 卡、導航、車充及行李空間', description: '確認設備能正常運作。' },
      { id: 34, level: 'recommended', role: 'driver', title: '測試手機投影、導航及支架', description: '取車停妥後確認相容性與安裝位置，不遮擋視線及安全氣囊。' },
    ],
  },
  {
    title: '返程前',
    items: [
      { id: 29, level: 'group', role: 'group', title: '確認航班、還車及返台交通', description: '提前離開倉敷；加油與接駁留足時間。' },
      { id: 30, level: 'conditional', role: 'driver', title: '依租車合約加滿油、留收據', description: '依實際契約於指定／認可加油站加滿並留收據；還車前檢查遺留物品。', link: { href: '#fuel-airport', label: '米子機場候選加油站' } },
      { id: 31, level: 'conditional', role: 'all', title: '確認入台食品、動植物檢疫與申報', description: '攜帶相關物品時依法辦理；不確定不要帶。' },
      { id: 32, level: 'recommended', role: 'all', title: '檢查免稅品、行李重量與房內遺留物', description: '減少額外費用及物品遺失。' },
      { id: 36, level: 'optional', role: 'all', owner: '個人', noNotApplicable: true, title: '輕量折疊露營椅（發呆／チェアリング）', description: '確認托運及現場使用規定；可用公共座椅替代，不影響必要進度。' },
    ],
  },
]
