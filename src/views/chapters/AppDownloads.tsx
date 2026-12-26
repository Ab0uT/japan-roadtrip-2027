import { useState } from 'react'
import { Disclosure } from '../../controls/Disclosure/Disclosure.tsx'
import { ExternalLink } from '../../controls/ExternalLink/ExternalLink.tsx'
import { Select } from '../../controls/Select/Select.tsx'
import { TRAVEL_APPS } from '../../data/apps.ts'
import { useShowHiddenContent } from '../../services/hiddenContent.ts'
import styles from './chapter.module.css'

type Platform = 'all' | 'android' | 'ios'

/** 建議的 App，可只顯示自己手機平台的下載連結。 */
export function AppDownloads() {
  const [platform, setPlatform] = useState<Platform>('all')
  useShowHiddenContent('apps', () => setPlatform('all'))

  return (
    <>
      <div className={styles.filter}>
        <Select
          label="平台"
          options={[
            { value: 'all', label: '全部' },
            { value: 'android', label: 'Android' },
            { value: 'ios', label: 'iOS' },
          ]}
          value={platform}
          onChange={setPlatform}
        />
      </div>
      {TRAVEL_APPS.map(({ name, purpose, android, ios }) => (
        <Disclosure key={name} summary={name} open>
          <p>{purpose}</p>
          <p data-search="off">
            <span hidden={platform === 'ios'}>
              <ExternalLink href={android}>Android 下載</ExternalLink>　
            </span>
            <span hidden={platform === 'android'}>
              <ExternalLink href={ios}>iOS 下載</ExternalLink>
            </span>
          </p>
        </Disclosure>
      ))}
    </>
  )
}
