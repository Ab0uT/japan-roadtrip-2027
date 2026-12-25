import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { applySettings } from './views/shares/theme/theme.ts'
import { ThemeSwitch } from './views/shares/theme/ThemeSwitch.tsx'

// 在畫面出現前套用，避免先閃過另一種顏色
applySettings()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* T007 建立頁首後移入 PageTemplate */}
    <ThemeSwitch />
    <App />
  </StrictMode>,
)

// 開發模式不註冊，避免快取干擾即時更新
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker
    .register(`${import.meta.env.BASE_URL}sw.js`)
    .catch((error) => console.error('離線功能註冊失敗：', error))
}
