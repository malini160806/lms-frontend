import { useEffect } from 'react'
import { usePreferenceStore } from '@/stores/usePreferenceStore'

export function useThemeSync() {
  const theme = usePreferenceStore((s) => s.theme)
  const reducedMotion = usePreferenceStore((s) => s.reducedMotion)

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'system') {
      root.removeAttribute('data-theme')
    } else {
      root.setAttribute('data-theme', theme)
    }
  }, [theme])

  useEffect(() => {
    document.documentElement.setAttribute('data-reduced-motion', String(reducedMotion))
  }, [reducedMotion])
}
