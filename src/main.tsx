import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/hind-siliguri/400.css'
import '@fontsource/hind-siliguri/500.css'
import '@fontsource/hind-siliguri/600.css'
import '@fontsource/hind-siliguri/700.css'
import '@fontsource/jetbrains-mono/500.css'
import './index.css'
import AppRouter from './app/AppRouter.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppRouter />
  </StrictMode>,
)
