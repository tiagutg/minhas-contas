import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import App from './App'
import './index.css'
import './store'
import { requestPersistence } from './store/storage'

requestPersistence()
registerSW({ immediate: true })
// Cache do service worker antigo, que não é mais usado.
window.caches?.delete('contas-v5').catch(() => {})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
