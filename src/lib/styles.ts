import { useEffect, useState } from 'react'

export type AppStyle = 'coral' | 'stories' | 'studio' | 'cinema' | 'ocean'

export const STYLES: { id: AppStyle; label: string; desc: string; swatch: string; alwaysDark: boolean }[] = [
  { id: 'coral', label: 'ปะการังสว่าง', desc: 'ขาวสะอาด เน้นชมพูปะการัง', swatch: 'linear-gradient(135deg, #FFFFFF 0 45%, #FFE3E8 45% 80%, #E31C5F 80%)', alwaysDark: false },
  { id: 'stories', label: 'สตอรี่ไล่สี', desc: 'ขาว สดใส ไล่สีชมพูส้ม', swatch: 'linear-gradient(45deg, #FEDA75, #FA7E1E, #D62976, #962FBF, #4F5BD5)', alwaysDark: false },
  { id: 'studio', label: 'สตูดิโอเทมเพลต', desc: 'ม่วงฟ้า การ์ดแบบเทมเพลต', swatch: 'linear-gradient(135deg, #00C4CC, #7D2AE8)', alwaysDark: false },
  { id: 'cinema', label: 'โรงหนังมืด', desc: 'พื้นดำ เน้นแดง', swatch: 'linear-gradient(160deg, #5C0A0F, #141414)', alwaysDark: true },
  { id: 'ocean', label: 'มหาสมุทรคืน', desc: 'น้ำเงินเข้ม เน้นฟ้า', swatch: 'linear-gradient(120deg, #0F2B44, #1A7FA8)', alwaysDark: true },
]

export const DEFAULT_STYLE: AppStyle = 'coral'
const KEY = 'coe_style'
const EVENT = 'coe-style-change'

/** Looks from the earlier 9-theme picker, mapped to the closest of the four. */
const LEGACY: Record<string, AppStyle> = { instagram: 'stories', canva: 'studio', netflix: 'cinema', prime: 'ocean' }

export function readStyle(): AppStyle {
  try {
    const v = localStorage.getItem(KEY)
    if (STYLES.some((s) => s.id === v)) return v as AppStyle
    if (v && LEGACY[v]) return LEGACY[v]
  } catch {
    /* no storage */
  }
  return DEFAULT_STYLE
}

export function applyStyle(style: AppStyle) {
  document.documentElement.dataset.style = style
  const meta = document.querySelector('meta[name="theme-color"]')
  const colors: Record<AppStyle, string> = { coral: '#FFFFFF', stories: '#FFFFFF', studio: '#5A32FA', cinema: '#141414', ocean: '#0F171E' }
  meta?.setAttribute('content', colors[style])
}

/** The look the person picked; every component using it re-renders when it changes. */
export function useAppStyle() {
  const [style, setStyleState] = useState<AppStyle>(readStyle)
  useEffect(() => {
    const on = () => setStyleState(readStyle())
    window.addEventListener(EVENT, on)
    return () => window.removeEventListener(EVENT, on)
  }, [])
  const setStyle = (s: AppStyle) => {
    try {
      localStorage.setItem(KEY, s)
    } catch {
      /* no storage */
    }
    applyStyle(s)
    window.dispatchEvent(new Event(EVENT))
  }
  return [style, setStyle] as const
}
