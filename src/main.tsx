import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import App from './App.tsx'
import { useGradientStore } from './store/useGradientStore'
import { initStateFromUrl, startUrlSync } from './store/urlSync'
import './index.css'

initStateFromUrl()
startUrlSync()

// Follow the system color scheme — no user-facing toggle, light/dark tracks
// `prefers-color-scheme` live (both palettes are defined in src/index.css).
const darkSchemeQuery = window.matchMedia('(prefers-color-scheme: dark)')
const applyColorScheme = (isDark: boolean) => document.documentElement.classList.toggle('dark', isDark)
applyColorScheme(darkSchemeQuery.matches)
darkSchemeQuery.addEventListener('change', (e) => applyColorScheme(e.matches))

if (window.matchMedia('(prefers-reduced-motion: reduce)').matches && !window.location.hash.startsWith('#s=')) {
  const s = useGradientStore.getState()
  s.patch({ motion: { ...s.gradient.motion, enabled: false } })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </StrictMode>,
)
