import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import App from './App.tsx'
import './index.css'

registerSW({
  immediate: true,
  onNeedRefresh() {
    // Auto-update is enabled in VitePWA config; new SW will activate on next load.
  },
  onOfflineReady() {
    // Core assets cached for offline use.
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
