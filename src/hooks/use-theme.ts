import { useEffect } from 'react'
import { useAppStore } from '@/store'

/** Aplica o tema escolhido; no automático, acompanha o aparelho. */
export function useTheme() {
  const theme = useAppStore((s) => s.theme)

  useEffect(() => {
    const system = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () =>
      document.documentElement.classList.toggle(
        'dark',
        theme === 'dark' || (theme === 'auto' && system.matches),
      )
    apply()
    system.addEventListener('change', apply)
    return () => system.removeEventListener('change', apply)
  }, [theme])
}
