import { useEffect, useState } from 'react'
import type { Level } from './types'
import { STYLES, readStyle } from './styles'

const LEVEL_KEY = 'coe_selected_level'

export function useSelectedLevel() {
  const [level, setLevelState] = useState<Level | null>(() => {
    const v = localStorage.getItem(LEVEL_KEY)
    return v === 'P' || v === 'S' || v === 'W' ? v : null
  })
  const setLevel = (l: Level) => {
    localStorage.setItem(LEVEL_KEY, l)
    setLevelState(l)
  }
  return [level, setLevel] as const
}

export function useTheme() {
  const [theme, setThemeState] = useState<'light' | 'dark' | 'system'>(
    () => (localStorage.getItem('coe_theme') as 'light' | 'dark' | 'system') || 'system'
  )
  useEffect(() => {
    const root = document.documentElement
    const apply = () => {
      const alwaysDark = STYLES.find((s) => s.id === readStyle())?.alwaysDark ?? false
      const dark =
        alwaysDark ||
        theme === 'dark' ||
        (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
      root.classList.toggle('dark', dark)
    }
    apply()
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    mq.addEventListener('change', apply)
    window.addEventListener('coe-style-change', apply)
    return () => {
      mq.removeEventListener('change', apply)
      window.removeEventListener('coe-style-change', apply)
    }
  }, [theme])
  const setTheme = (t: 'light' | 'dark' | 'system') => {
    localStorage.setItem('coe_theme', t)
    setThemeState(t)
  }
  return [theme, setTheme] as const
}
