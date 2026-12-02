import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// 字体全部自托管：Google Fonts 在中国大陆无法稳定加载
import '@fontsource-variable/geist'
import '@fontsource-variable/jetbrains-mono/wght.css'
import './index.css'
import App from './App.tsx'

// 中文衬线字体异步加载，见 fonts.ts
void import('./fonts')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
