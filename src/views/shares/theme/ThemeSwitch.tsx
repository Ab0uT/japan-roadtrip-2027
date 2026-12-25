import { IconButton } from '../../../controls/Button/Button.tsx'
import { Icon, type IconName } from '../../../controls/Icon/Icon.tsx'
import { nextTheme, toggleLarge, useSettings, type Theme } from './theme.ts'

const THEME_VIEW: Record<Theme, { label: string; icon: IconName }> = {
  auto: { label: '自動', icon: 'auto' },
  dark: { label: '深色', icon: 'moon' },
  light: { label: '淺色', icon: 'sun' },
}

/** 頁首的大字模式與色彩模式按鈕。 */
export function ThemeSwitch() {
  const { theme, large } = useSettings()
  const { label, icon } = THEME_VIEW[theme]

  return (
    <>
      <IconButton label="大字模式" aria-pressed={large} onClick={toggleLarge}>
        Aa
      </IconButton>
      <IconButton label={`色彩模式：${label}`} title={label} onClick={nextTheme}>
        <Icon name={icon} />
      </IconButton>
    </>
  )
}
