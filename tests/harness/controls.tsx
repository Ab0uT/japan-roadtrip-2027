// 只供 tests/e2e/controls.spec.ts 使用，不會進入網站
import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import '../../src/index.css'
import { Button, ButtonLink, IconButton } from '../../src/controls/Button/Button.tsx'
import { ChoiceGroup } from '../../src/controls/ChoiceGroup/ChoiceGroup.tsx'
import { Notice } from '../../src/controls/Notice/Notice.tsx'
import { ProgressBar } from '../../src/controls/ProgressBar/ProgressBar.tsx'
import { Select } from '../../src/controls/Select/Select.tsx'
import { Table } from '../../src/controls/Table/Table.tsx'
import { Tag } from '../../src/controls/Tag/Tag.tsx'
import { Toast, type ToastMessage } from '../../src/controls/Toast/Toast.tsx'
import { applySettings } from '../../src/views/shares/theme/theme.ts'

applySettings()

const ROUTES = [
  { value: 'short', label: 'A 島根精簡版' },
  { value: 'full', label: 'B 完整環狀' },
] as const
const DAYS = [
  { value: '1', label: '5/17', note: '一' },
  { value: '2', label: '5/18', note: '二' },
  { value: '3', label: '5/19', note: '三' },
  { value: '4', label: '5/20', note: '四' },
  { value: '5', label: '5/21', note: '五' },
] as const
const STATUSES = ['尚未準備', '準備中', '已完成', '已有替代方案'].map((value) => ({ value, label: value }))

// oxlint-disable-next-line react/only-export-components
function Harness() {
  const [route, setRoute] = useState<'short' | 'full'>('short')
  const [day, setDay] = useState<'1' | '2' | '3' | '4' | '5'>('2')
  const [status, setStatus] = useState('尚未準備')
  const [presses, setPresses] = useState(0)
  const [pressed, setPressed] = useState(false)
  const [message, setMessage] = useState<ToastMessage | null>(null)

  return (
    <main style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '1rem', padding: '1rem', background: 'var(--color-card)' }}>
      <output style={{ overflowWrap: 'anywhere' }}>{JSON.stringify({ route, day, status, presses })}</output>
      <Button block onClick={() => setPresses(presses + 1)}>
        開啟當日導航
      </Button>
      <Button variant="outline" onClick={() => setMessage({ text: '已複製' })}>
        複製文字
      </Button>
      <Button variant="sos">緊急求助</Button>
      <Button disabled>無法使用</Button>
      <ButtonLink href="#map">用外部地圖導航</ButtonLink>
      <IconButton label="搜尋" aria-pressed={pressed} onClick={() => setPressed(!pressed)}>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-4-4" />
        </svg>
      </IconButton>
      <ChoiceGroup label="路線" choices={ROUTES} value={route} onChange={setRoute} />
      <ChoiceGroup label="日期" variant="day" choices={DAYS} value={day} onChange={setDay} />
      <ChoiceGroup label="插畫上的日期" variant="day-scene" choices={DAYS} value={day} onChange={setDay} />
      <Select label="旅行模式" options={STATUSES} value={status} onChange={setStatus} />
      <Select label="護照狀態" hideLabel emphasis options={STATUSES} value={status} onChange={setStatus} />
      <div>
        <Tag>法規必要</Tag> <Tag>本團必要</Tag>
      </div>
      <Table
        label="費用明細"
        columns={['項目', '說明', '金額（NT$）']}
        numeric={[2]}
        rows={[
          ['機票行李', '三光エナジーサービス 米子鬼太郎空港給油所', '8,962'],
          ['住宿', <a key="hotel" href="#hotel">地圖／評論</a>, '6,450'],
        ]}
        total={['全團總額', '', '49,127']}
      />
      <ProgressBar label="適用必要事項" value={2} max={19} text="已處理 2 / 19" />
      <ProgressBar label="沒有適用事項" value={0} max={0} text="已處理 0 / 0" />
      <Notice>山區與高速路段不要等亮油燈才補油。</Notice>
      <Notice tone="danger">
        先確保安全，受傷、急病或火災撥 <a href="#119">119</a>。
      </Notice>
      <Toast message={message} onClose={() => setMessage(null)} />
    </main>
  )
}

createRoot(document.getElementById('root')!).render(<Harness />)
