import { Table } from '../../controls/Table/Table.tsx'
import { MORE_PHRASES } from '../../data/phrases.ts'
import { PhraseList } from './PhraseList.tsx'

export function Language() {
  return (
    <>
      <p>可搜尋中文或日文，點選句子放大給店員看。</p>
      <PhraseList />
      <h3>常用補充句（中／日／英）</h3>
      <Table
        label="常用補充句"
        columns={['中文', '日文', 'English']}
        rows={MORE_PHRASES.map(([zh, ja, en]) => [
          zh,
          <span key="ja" lang="ja">
            {ja}
          </span>,
          <span key="en" lang="en">
            {en}
          </span>,
        ])}
        stack
      />
      <p>
        餐廳或緊急情況，另見 <a href="#food">飲食卡</a> 與 <a href="#help">緊急求助卡</a>。
      </p>
    </>
  )
}
