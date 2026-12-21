import { useState, useSyncExternalStore } from 'react'
import { applyAppearance, MODE_KEY, readMode, readStyle, STYLE_KEY, type Mode, type ThemeId } from './themes'
import type { Level } from './types'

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

// Appearance (UI theme + light/dark mode), shared by every component that uses it.
type Appearance = { style: ThemeId; mode: Mode }
let appearance: Appearance = { style: readStyle(), mode: readMode() }
const listeners = new Set<() => void>()

function setAppearance(next: Partial<Appearance>) {
  appearance = { ...appearance, ...next }
  localStorage.setItem(STYLE_KEY, appearance.style)
  localStorage.setItem(MODE_KEY, appearance.mode)
  applyAppearance(appearance.style, appearance.mode)
  listeners.forEach((l) => l())
}

export function initAppearance() {
  applyAppearance(appearance.style, appearance.mode)
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (appearance.mode === 'system') applyAppearance(appearance.style, appearance.mode)
  })
}

export function useAppearance() {
  const a = useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => appearance
  )
  return {
    style: a.style,
    mode: a.mode,
    setStyle: (style: ThemeId) => setAppearance({ style }),
    setMode: (mode: Mode) => setAppearance({ mode }),
  }
}
