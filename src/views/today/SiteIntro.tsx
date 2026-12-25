import styles from './SiteIntro.module.css'

/** 網站名稱、版本與訂位狀態。 */
export function SiteIntro() {
  return (
    <div className={styles.intro}>
      <p className={styles.eyebrow}>JAPAN ROAD TRIP / 2027</p>
      <p className={styles.name}>島根・山陰山陽 自駕旅遊指南 V5.2</p>
      <p>米子進出・五天四夜・1–6 人（單人優先）</p>
      <ul>
        <li>05.17 — 05.21 已訂機票</li>
        <li>甲租甲還</li>
        <li>預留充足時間</li>
      </ul>
      <p>
        神社 · 日本海 · 玉造溫泉 · 倉敷
        <br />
        隨時查詢，自由探索，不需要完成所有非必要準備。
      </p>
      <p className={styles.eyebrow}>
        2026/12/24・V5.2 雙路線｜機票與 A 路線住宿已訂、租車未訂，出發前複核。
      </p>
    </div>
  )
}
