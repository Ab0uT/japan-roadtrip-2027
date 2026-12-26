import { useState } from 'react'
import { Button } from '../../controls/Button/Button.tsx'
import { Notice } from '../../controls/Notice/Notice.tsx'
import { ProgressBar } from '../../controls/ProgressBar/ProgressBar.tsx'
import { Select } from '../../controls/Select/Select.tsx'
import { Tag } from '../../controls/Tag/Tag.tsx'
import { LEVEL_LABELS, OWNER_LABELS, PREP_STAGES, type PrepItem, type PrepStatus } from '../../data/prep.ts'
import { downloadText } from '../../services/download.ts'
import { useShowHiddenContent } from '../../services/hiddenContent.ts'
import { readChoice, writeText } from '../../services/storage.ts'
import { filterPrep, isDone, prepProgress, statusOptions, type PrepFilters } from '../../utils/prep.ts'
import chapter from './chapter.module.css'
import styles from './Prep.module.css'

type Options<T extends string> = readonly { value: T; label: string }[]

const TRIP_MODES: Options<PrepFilters['tripMode']> = [
  { value: 'solo', label: '單人（精簡團體協調）' },
  { value: 'group', label: '多人' },
]
const EXPERIENCES: Options<PrepFilters['experience']> = [
  { value: 'all', label: '完整指南' },
  { value: 'travel', label: '已有海外旅遊經驗' },
  { value: 'japan', label: '已有日本旅遊經驗' },
  { value: 'drive', label: '已有日本自駕經驗' },
]
const ROLES: Options<PrepFilters['role']> = [
  { value: 'all', label: '全部（全團檢視）' },
  { value: 'passenger', label: '一般乘客' },
  { value: 'driver', label: '駕駛者' },
  { value: 'group', label: '團體負責人' },
]
const LEVELS: Options<PrepFilters['level']> = [
  { value: 'all', label: '全部事項' },
  { value: 'required', label: '必要及條件必要' },
  { value: 'legal', label: '法規必要' },
  { value: 'group', label: '本團必要' },
  { value: 'conditional', label: '條件必要' },
  { value: 'recommended', label: '建議' },
  { value: 'optional', label: '選用' },
]
const STATUSES: Options<PrepFilters['status']> = [
  { value: 'all', label: '全部' },
  { value: 'pending', label: '待確認／未準備' },
  { value: 'done', label: '已處理' },
]

const ALL_ITEMS = { experience: 'all', role: 'all', level: 'all', status: 'all' } as const
const ITEMS = PREP_STAGES.flatMap(({ items }) => items)
const eachItem = (pick: (item: PrepItem) => PrepStatus): Record<number, PrepStatus> =>
  Object.fromEntries(ITEMS.map((item) => [item.id, pick(item)]))
const defaultStatus = (item: PrepItem) => statusOptions(item)[0]

export function Prep() {
  const [filters, setFilters] = useState<PrepFilters>(() => ({
    ...ALL_ITEMS,
    tripMode: readChoice('tripMode', ['solo', 'group'], 'solo'),
  }))
  const [statuses, setStatuses] = useState(() =>
    eachItem((item) => readChoice(`prep-${item.id}`, statusOptions(item), defaultStatus(item))),
  )
  const [saved, setSaved] = useState(true)

  const filter = (change: Partial<PrepFilters>) => setFilters({ ...filters, ...change })
  const changeStatus = (item: PrepItem, status: PrepStatus) => {
    setStatuses({ ...statuses, [item.id]: status })
    setSaved(writeText(`prep-${item.id}`, status))
  }
  const reset = () => {
    if (!confirm('清除本機準備進度？')) return
    setStatuses(eachItem(defaultStatus))
    setSaved(ITEMS.map((item) => writeText(`prep-${item.id}`, defaultStatus(item))).every(Boolean))
  }
  const exportList = () =>
    downloadText(
      'sanin-preparation.txt',
      ['2027 山陰山陽準備清單', ...ITEMS.map((item) => `${item.title}：${statuses[item.id]}`)].join('\n'),
    )

  // 搜尋結果可能被篩選隱藏；單人模式隱藏的項目另改為多人檢視，不變更已存的模式
  useShowHiddenContent('prep', (id) => {
    const multiOnly = ITEMS.find((item) => item.id === id)?.multiOnly
    setFilters({ ...ALL_ITEMS, tripMode: multiOnly ? 'group' : filters.tripMode })
  })

  const visible = new Set(filterPrep(filters, statuses).flatMap(({ items }) => items))
  const { done, total, notApplicable } = prepProgress(filters, statuses)

  return (
    <>
      <Select
        label="旅行模式"
        options={TRIP_MODES}
        value={filters.tripMode}
        onChange={(tripMode) => {
          filter({ tripMode })
          setSaved(writeText('tripMode', tripMode))
        }}
      />
      <p>單人保留安全、證件、住宿及通訊準備；無副駕時更重視語音導航、電力與休息。</p>
      <p>
        必要性與注意程度分開。法規／契約要求不因旅遊經驗而消失；本團必要是目前的共同規範，並非法律。選用可略過，建議可替代。
      </p>
      <div className={chapter.form}>
        <Select label="旅遊經驗" options={EXPERIENCES} value={filters.experience} onChange={(experience) => filter({ experience })} />
        <Select label="適用身分" options={ROLES} value={filters.role} onChange={(role) => filter({ role })} />
        <Select label="必要性" options={LEVELS} value={filters.level} onChange={(level) => filter({ level })} />
        <Select label="狀態" options={STATUSES} value={filters.status} onChange={(status) => filter({ status })} />
      </div>
      <p role="status" data-search="off" className={chapter.small}>
        {filters.experience === 'all'
          ? '完整模式：依身分與篩選顯示。'
          : '經驗模式：預設精簡非必要教學；可選「建議」或「選用」重新查看。'}
        {visible.size === 0 && '沒有符合篩選的事項。'}
      </p>
      <div role="status" data-search="off" className={styles.progress}>
        <ProgressBar
          label="適用必要事項"
          value={done}
          max={total}
          text={`已處理 ${done} / ${total}${notApplicable ? `（含 ${notApplicable} 項確認不適用）` : ''}`}
        />
        <p className={chapter.small}>非必要事項不影響此進度。</p>
      </div>
      <div role="alert">{!saved && <Notice>瀏覽器無法儲存，關閉頁面後進度會遺失，請匯出清單備份。</Notice>}</div>
      {PREP_STAGES.map(({ title, items }) => (
        <section key={title} hidden={!items.some((item) => visible.has(item))}>
          <h3>{title}</h3>
          <ul className={styles.items}>
            {items.map((item) => (
              <li key={item.id} hidden={!visible.has(item)} data-search="item" data-item={item.id}>
                <Tag>{LEVEL_LABELS[item.level]}</Tag> <small>{item.owner ?? OWNER_LABELS[item.role]}</small>
                <strong>{item.title}</strong>
                <p>
                  {item.description}
                  {item.link && (
                    <>
                      <a href={item.link.href}>{item.link.label}</a>。
                    </>
                  )}
                </p>
                <Select
                  label={`${item.title}狀態`}
                  hideLabel
                  options={statusOptions(item).map((value) => ({ value, label: value }))}
                  value={statuses[item.id]}
                  onChange={(status) => changeStatus(item, status)}
                  emphasis={isDone(item, statuses[item.id])}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}
      <div className={styles.actions}>
        <Button onClick={exportList}>匯出清單</Button>
        <Button variant="outline" onClick={reset}>
          重設進度
        </Button>
      </div>
      <p className={chapter.small}>
        進度僅反映選取身分的適用項目；不適用只可用於條件必要／非必要。法規項目不能用自行略過取代。個人清單存在此裝置的瀏覽器，若檔案預覽器不允許儲存，可匯出文字。多人不會自動同步。
      </p>
    </>
  )
}
