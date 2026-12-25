import styles from './FuelTypes.module.css'

/** 日本加油站常見的油種標示顏色。 */
export function FuelTypes() {
  return (
    <div className={styles.types}>
      <b className={styles.regular}>
        レギュラー
        <br />
        普通汽油
      </b>
      <b className={styles.premium}>
        ハイオク
        <br />
        高級汽油
      </b>
      <b className={styles.diesel}>
        軽油
        <br />
        柴油
      </b>
    </div>
  )
}
