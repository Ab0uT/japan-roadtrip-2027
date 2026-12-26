import { ButtonLink } from '../../controls/Button/Button.tsx'
import { ChoiceGroup } from '../../controls/ChoiceGroup/ChoiceGroup.tsx'
import { Icon } from '../../controls/Icon/Icon.tsx'
import { DAYS } from '../../data/itinerary.ts'
import { setRouteMode, useRouteMode } from '../../services/routeMode.ts'
import { navigationUrl } from '../../utils/googleMaps.ts'
import styles from './DayPanel.module.css'

interface DayProps {
  /** 選定的日期，從 0 起算 */
  index: number
  onChange: (index: number) => void
}

/** 頁首插畫上的當日標題與日期列。 */
export function DayHero({ index, onChange }: DayProps) {
  const days = DAYS[useRouteMode()]
  const day = days[index]

  return (
    <>
      <div className={styles.heading}>
        <p className={styles.date}>
          第 {index + 1} 天，{day.date}（{day.weekday}）
        </p>
        <h1 className={styles.title}>{day.title}</h1>
      </div>
      <div data-print="off" className={styles.days}>
        <ChoiceGroup
          label="選擇日期"
          variant="day-scene"
          choices={days.map(({ date, weekday }, i) => ({ value: String(i), label: date, note: weekday }))}
          value={String(index)}
          onChange={(value) => onChange(Number(value))}
        />
      </div>
    </>
  )
}

/** 選定日期的路線、導航與住宿。 */
export function DayPanel({ index }: { index: number }) {
  const mode = useRouteMode()
  const day = DAYS[mode][index]

  return (
    <div className={styles.panel}>
      <div className={styles.actions}>
        <div className={styles.route}>
          <ChoiceGroup
            label="切換路線"
            choices={[
              { value: 'short', label: 'A 島根精簡版' },
              { value: 'full', label: 'B 完整環狀' },
            ]}
            value={mode}
            onChange={setRouteMode}
          />
        </div>
        <div className={styles.navigate}>
          <ButtonLink block href={navigationUrl(day.stops)} target="_blank" rel="noopener noreferrer">
            <Icon name="navigate" />
            開啟當日導航
          </ButtonLink>
        </div>
      </div>
      <ol aria-label="當日路線" className={styles.stops}>
        {day.stops.map((stop, i) => (
          <li key={i}>
            <span>{stop}</span>
            {i < day.stops.length - 1 && <Icon name="go" />}
          </li>
        ))}
      </ol>
      <dl className={styles.notes}>
        <div>
          <dt>住宿</dt>
          <dd>{day.stay}</dd>
        </div>
        <div>
          <dt>駕駛估算</dt>
          <dd>{day.driving}</dd>
        </div>
      </dl>
    </div>
  )
}
