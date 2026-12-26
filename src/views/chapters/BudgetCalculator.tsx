import { Button } from '../../controls/Button/Button.tsx'
import { Disclosure } from '../../controls/Disclosure/Disclosure.tsx'
import { Notice } from '../../controls/Notice/Notice.tsx'
import { Select } from '../../controls/Select/Select.tsx'
import { Table } from '../../controls/Table/Table.tsx'
import { TextField } from '../../controls/TextField/TextField.tsx'
import { BUDGET_INPUTS } from '../../data/budget.ts'
import { resetBudget, setBudgetField, useBudget } from '../../services/budget.ts'
import { formatNtd, PEOPLE } from '../../utils/budget.ts'
import styles from './BudgetCalculator.module.css'
import chapter from './chapter.module.css'

const PEOPLE_OPTIONS = PEOPLE.map((value) => ({ value, label: `${value} 人` }))

/** 預算試算。輸入的金額會保留在本機瀏覽器。 */
export function BudgetCalculator() {
  const { values, saved, items, total, perPerson } = useBudget()

  return (
    <div role="group" aria-label="預算試算" data-search="off">
      <div className={styles.summary}>
        <div role="status">
          <div className={styles.label}>每人平均</div>
          <div className={styles.amount}>{formatNtd(perPerson)}</div>
        </div>
        <Select
          label="同行人數"
          options={PEOPLE_OPTIONS}
          value={values.people}
          onChange={(value) => setBudgetField('people', value)}
        />
      </div>
      <Table
        label="預算明細"
        columns={['項目', '金額']}
        rows={items.map(({ label, amount }) => [label, formatNtd(amount)])}
        total={['全團總額（含備用金）', formatNtd(total)]}
        numeric={[1]}
      />
      <div role="alert">{!saved && <Notice>瀏覽器無法儲存，關閉頁面後金額會恢復原狀。</Notice>}</div>
      <Disclosure summary="調整估算值">
        <div className={chapter.form}>
          {BUDGET_INPUTS.map(({ field, label, min = 0, max, step }) => (
            <TextField
              key={field}
              type="number"
              label={label}
              min={min}
              max={max}
              step={step}
              value={values[field]}
              onChange={(value) => setBudgetField(field, value)}
            />
          ))}
        </div>
        <Button variant="outline" block onClick={resetBudget}>
          恢復估算值
        </Button>
      </Disclosure>
    </div>
  )
}
