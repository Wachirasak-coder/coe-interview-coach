import { useEffect, useRef, useState } from 'react'
import { Check, Palette } from 'lucide-react'
import { isDark, THEMES, type ThemeDef } from '../lib/themes'
import { useAppearance } from '../lib/appState'

/** Small preview of a theme: header strip, card and button in its own colours. */
export function ThemeSwatch({ theme, dark, size = 'md' }: { theme: ThemeDef; dark: boolean; size?: 'sm' | 'md' }) {
  const p = dark || theme.forceDark ? theme.dark : theme.light
  const h = size === 'sm' ? 'h-9 w-12' : 'h-20 w-full'
  return (
    <span
      aria-hidden
      className={`relative block overflow-hidden shrink-0 ${h}`}
      style={{ background: p.surfaceAlt, borderRadius: size === 'sm' ? 8 : 12, border: `1px solid ${p.border}` }}
    >
      <span className="absolute left-0 right-0 top-0 h-1/4" style={{ background: p.headerBg, borderBottom: `1px solid ${p.border}` }} />
      <span
        className="absolute left-[12%] top-[38%] w-[52%] h-[44%]"
        style={{ background: p.surface, borderRadius: theme.radiusCard === '24px' ? 8 : 4, border: `1px solid ${p.border}` }}
      >
        <span className="absolute left-[12%] top-[22%] w-[70%] h-[14%] rounded" style={{ background: p.text, opacity: 0.75 }} />
        <span className="absolute left-[12%] top-[52%] w-[45%] h-[12%] rounded" style={{ background: p.textMuted, opacity: 0.6 }} />
      </span>
      <span
        className="absolute right-[10%] top-[58%] w-[22%] h-[22%]"
        style={{ background: p.primaryGradient, borderRadius: theme.radiusBtn === '999px' ? 999 : 4 }}
      />
    </span>
  )
}

export default function ThemePicker() {
  const { style, mode, setStyle } = useAppearance()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={ref} className="relative ml-auto md:ml-0">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="เลือกธีม"
        aria-expanded={open}
        className="w-10 h-10 rounded-full grid place-items-center border transition hover:shadow"
        style={{ borderColor: 'var(--border)', color: 'var(--primary)' }}
      >
        <Palette size={18} />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-72 max-h-[70vh] overflow-auto p-2 z-30 shadow-xl"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-card)' }}
        >
          <div className="px-2 pt-1 pb-2 text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            เลือกหน้าตาแอป
          </div>
          {THEMES.map((t) => (
            <button
              key={t.id}
              role="menuitemradio"
              aria-checked={style === t.id}
              onClick={() => {
                setStyle(t.id)
                setOpen(false)
              }}
              className="w-full flex items-center gap-3 p-2 text-left rounded-lg hover:bg-[var(--surface-alt)]"
            >
              <ThemeSwatch theme={t} dark={isDark(t, mode)} size="sm" />
              <span className="flex-1 min-w-0">
                <span className="block text-sm font-semibold">{t.name}</span>
                <span className="block text-xs truncate" style={{ color: 'var(--text-muted)' }}>{t.desc}</span>
              </span>
              {style === t.id && <Check size={16} style={{ color: 'var(--primary)' }} />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
