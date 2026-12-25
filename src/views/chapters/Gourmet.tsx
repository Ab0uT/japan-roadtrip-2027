import { Table } from '../../controls/Table/Table.tsx'
import { LOCAL_DISHES, RESTAURANTS } from '../../data/places.ts'
import { DayPlaceTable } from './DayPlaceTable.tsx'

export function Gourmet() {
  return (
    <>
      <p>
        避開牛豬雞，魚貝及蛋依個人接受程度；優先熟食。非認證素食；高湯、肉萃取、共用油須確認。店家為先前候選，2027
        公休、菜單、停車及營業時間待核。
      </p>
      <DayPlaceTable label="餐廳與咖啡候選" columns={['日', '候選', '特色', '查詢']} places={RESTAURANTS} />
      <Table label="地方料理" columns={['地方料理', '日圓參考', '注意']} rows={LOCAL_DISHES} />
      <p>
        五天餐飲參考：早餐4×600＋午餐5×1500＋晚餐4×2200＋咖啡5×800＝¥22,700（約
        NT$4,994，假設0.22）。可在預算試算調整每日餐飲。<a href="#food">飲食限制溝通卡</a>
      </p>
    </>
  )
}
