import { useState } from 'react'
import { LinkRow } from '../../controls/LinkRow/LinkRow.tsx'
import { Notice } from '../../controls/Notice/Notice.tsx'
import { TextField } from '../../controls/TextField/TextField.tsx'
import { readText, writeText, type LocalField } from '../../services/storage.ts'
import { phoneNumber } from '../../utils/phone.ts'
import styles from './chapter.module.css'

const PHONES = [
  { field: 'rentPhone', label: '租車救援電話', call: '租車救援', placeholder: '取車後填寫' },
  { field: 'insPhone', label: '保險救援電話', call: '保險救援' },
  { field: 'contactPhone', label: '緊急聯絡人電話', call: '緊急聯絡人' },
] as const

/** 個人緊急資料，只存在本機瀏覽器；填入電話後顯示撥號連結。 */
export function PersonalContacts() {
  const [values, setValues] = useState<Record<LocalField, string>>(() => ({
    rentPhone: readText('local-rentPhone'),
    insPhone: readText('local-insPhone'),
    contactPhone: readText('local-contactPhone'),
    currentPlace: readText('local-currentPlace'),
  }))
  const [saved, setSaved] = useState(true)

  const change = (field: LocalField) => (value: string) => {
    setValues({ ...values, [field]: value })
    setSaved(writeText(`local-${field}`, value))
  }

  const calls = PHONES.flatMap(({ field, call }): [string, string][] => {
    const number = phoneNumber(values[field])
    return number ? [[`tel:${number}`, `${call} ${number}`]] : []
  })

  return (
    <>
      <div className={styles.form}>
        {PHONES.map(({ field, label, ...rest }) => (
          <TextField
            key={field}
            label={label}
            type="tel"
            placeholder={'placeholder' in rest ? rest.placeholder : undefined}
            value={values[field]}
            onChange={change(field)}
            hint={values[field].trim() && !phoneNumber(values[field]) ? '號碼不完整，還不能撥打' : undefined}
          />
        ))}
        <TextField label="今晚住宿／目前地址" value={values.currentPlace} onChange={change('currentPlace')} />
      </div>
      <div role="alert">{!saved && <Notice>瀏覽器無法儲存，關閉頁面後填寫的資料會消失，請另外記下。</Notice>}</div>
      {calls.length > 0 && <LinkRow links={calls} />}
    </>
  )
}
