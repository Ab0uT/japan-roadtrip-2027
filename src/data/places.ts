/** 地點表格的資料。`query` 是地圖搜尋文字，省略時為名稱加上「日本」。 */
export interface Place {
  name: string
  note: string
  query?: string
}

/** `day` 是行程第幾天 */
export interface DayPlace extends Place {
  day: string
}

export interface Shop extends Place {
  official?: string
}

export interface RestSpot extends Place {
  date: string
  view: string
  duration: string
}

export const SHORT_SHRINES: readonly DayPlace[] = [
  { day: '4', name: '玉作湯神社', note: '核心；願望石、溫泉街 30–45 分' },
  { day: '2', name: '出雲大社', note: '核心；二拜四拍手一拜 60–90 分' },
  { day: '2', name: '日御碕神社', note: '核心；海岸、朱紅社殿 30–45 分' },
  { day: '4', name: '八重垣神社', note: '優先；鏡之池 30–45 分' },
  { day: '4', name: '神魂神社', note: '優先；國寶本殿 20–40 分' },
  { day: '5', name: '美保神社', note: '核心；港町、惠比壽 30–45 分' },
  { day: '3', name: '長浜神社 出雲', note: '彈性；勝運、國引神話' },
  { day: '3', name: '須佐神社 出雲', note: '彈性；巨杉、山間路線' },
  { day: '4', name: '佐太神社 松江', note: '彈性；三殿' },
  { day: '4', name: '熊野大社 松江', note: '彈性；出雲國一宮' },
]

export const FULL_SHRINES: readonly DayPlace[] = [
  { day: '1', name: '玉作湯神社', note: '核心30–45分；願い石，社務所時間待核' },
  { day: '1', name: '玉造温泉', note: '核心；足湯、玉湯川，週一ゆ～ゆ休館待核' },
  { day: '1', name: '出雲大社', note: '核心；二拜四拍手一拜' },
  { day: '1', name: '稲佐の浜', note: '選用20分' },
  { day: '2', name: '道の駅 キララ多伎', note: '順路才停' },
  { day: '2', name: '温泉津温泉', note: '選用老街' },
  { day: '2', name: '道の駅 ゆうひパーク三隅', note: '海景、鐵道' },
  { day: '3', name: '松陰神社', note: '推薦30–60分' },
  { day: '3', name: '玉祖神社', note: '核心30–45分' },
  { day: '3', name: '防府天満宮', note: '選用' },
  { day: '4', name: '速谷神社', note: '核心30–45分；Smart IC需ETC' },
  { day: '5', name: '阿智神社', note: '推薦；航班優先' },
]

export const SHORT_SHOPS: readonly Shop[] = [
  { name: 'イオン松江ショッピングセンター', note: '第四天集中採購、藥妝、晚餐' },
  { name: '出雲 神門通り', note: '地方甜點、御守及雜貨' },
  { name: '道の駅キララ多伎', note: '無花果、食品' },
  { name: '米子鬼太郎空港', note: '最後補買，不延誤登機' },
]

export const FULL_SHOPS: readonly Shop[] = [
  { name: '三井アウトレットパーク倉敷', note: '運動服飾鞋類', official: 'https://mitsui-shopping-park.com/mop/kurashiki/' },
  { name: 'アリオ倉敷', note: '日用品餐飲；與OUTLET相鄰', official: 'https://kurashiki.ario.jp/' },
  { name: 'イオンモール倉敷', note: '集中採購替代方案', official: 'https://kurashiki.aeonmall.jp/' },
]

export const REST_SPOTS: readonly RestSpot[] = [
  {
    date: '5/17',
    name: '玉造溫泉河畔',
    view: '溪流、街景',
    duration: '20–30 分鐘',
    note: '使用公共座椅優先；不占用步道',
    query: '玉造温泉 玉湯川',
  },
  {
    date: '5/18',
    name: '稻佐之濱',
    view: '日本海',
    duration: '30–60 分鐘',
    note: '停車場及廁所候選；避開祭祀區與浪線',
    query: '稲佐の浜 出雲',
  },
  {
    date: '5/19',
    name: 'キララビーチ',
    view: '沙灘、海景',
    duration: '60–120 分鐘',
    note: '道之驛附近補給；留意強風與潮汐',
    query: 'キララビーチ 出雲',
  },
  {
    date: '5/19',
    name: 'キララトゥーリマキ公園',
    view: '高處海景',
    duration: '30–60 分鐘',
    note: '停車及設施待確認；避開懸崖',
    query: 'キララトゥーリマキ公園',
  },
  {
    date: '5/20',
    name: '宍道湖 Green Park',
    view: '草地、野鳥',
    duration: '30–60 分鐘',
    note: '目前週二休園；椅子使用規則待確認',
    query: '宍道湖グリーンパーク',
  },
  {
    date: '5/20',
    name: '岸公園',
    view: '湖畔夕陽',
    duration: '60–90 分鐘',
    note: '美術館周邊停車依規定；勿占草地活動區',
    query: '岸公園 松江',
  },
  {
    date: '5/21',
    name: '美保關港町',
    view: '港口、海景',
    duration: '10–20 分鐘',
    note: '公共休息區優先；不得進入作業碼頭；還車優先',
    query: '美保関 青石畳通り',
  },
]

export const RESTAURANTS: readonly DayPlace[] = [
  { day: '1', name: 'mame cafe 玉造温泉', note: '河畔咖啡、輕食；晚餐近住宿' },
  { day: '2', name: '荒木屋 出雲', note: '割子蕎麥麵；魚高湯確認' },
  { day: '2', name: 'そば処 田中屋 出雲', note: '蕎麥麵、蔬菜天婦羅；共用炸油確認' },
  { day: '2', name: '羽根屋本店 出雲', note: '晚餐備用蕎麥麵' },
  { day: '2', name: '日御碕 カフェ', note: '民家咖啡搜尋候選' },
  { day: '3', name: '道の駅キララ多伎', note: '無花果甜點、海景麵包' },
  { day: '3', name: '多伎 自家焙煎 コーヒー', note: '海景咖啡搜尋候選' },
  { day: '3', name: '石見銀山 大森 カフェ', note: '古民家午餐，或溫泉津擇一' },
  { day: '4', name: '喫茶きはる 松江', note: '抹茶和菓子' },
  { day: '4', name: '彩雲堂 松江', note: '和菓子伴手禮' },
  { day: '5', name: '味処まつや 美保関', note: '熟食烤魚或煮魚需詢問；排隊即略過' },
]

/** 料理、日圓參考價、注意事項 */
export const LOCAL_DISHES: readonly (readonly [string, string, string])[] = [
  ['割子蕎麥麵', '900–1600', '魚高湯'],
  ['蜆貝味噌湯定食', '1200–2000', '含貝'],
  ['出雲ぜんざい', '600–900', '紅豆、白玉'],
  ['多伎無花果甜點', '400–800', '乳製品依品項'],
  ['松江抹茶和菓子', '700–1500', '確認明膠'],
  ['烤魚定食', '1500–3500', '魚類熟食'],
]
