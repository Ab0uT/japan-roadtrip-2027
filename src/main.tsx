import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { registerOffline } from './services/offline.ts'
import { applySettings } from './views/shares/theme/theme.ts'

// 在畫面出現前套用，避免先閃過另一種顏色
applySettings()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

registerOffline()
