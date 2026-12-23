/** Line pictures for question sets, drawn on the pastel block of each card (the cards have no photos). */
import { QUESTION_SETS } from '../lib/sets'

type Kind = 'exam' | 'sld' | 'solar' | 'bolt' | 'list' | 'helmet' | 'cable' | 'all'

const KIND: Record<string, Kind> = {
  jun2569: 'exam', may2569: 'exam', mar2569: 'exam', jan2569: 'exam', nov2568: 'exam', wut2564: 'exam',
  sld59: 'sld', solar: 'solar', elec20: 'bolt', sfk22: 'list', pakhee: 'helmet', wutthi: 'cable',
}

/** One hue per set: icon colour, and mixed with the page surface for the pastel block. */
const HUE: Record<string, string> = {
  jun2569: '#E31C5F', may2569: '#1E9E6A', mar2569: '#E07A10', jan2569: '#D9354F', nov2568: '#8B5CF6', wut2564: '#6D4AD6',
  elec20: '#0E9AA7', sld59: '#2F6FD6', sfk22: '#16A34A', solar: '#D49A00', pakhee: '#D9468F', wutthi: '#475569',
}

export const REAL_EXAM_SETS = QUESTION_SETS.filter((s) => KIND[s.id] === 'exam').map((s) => s.id)

export function setHue(id: string | undefined) {
  return (id && HUE[id]) || '#717171'
}

/** Pastel block colour that also works on dark looks. */
export function setTint(id: string | undefined, pct = 14) {
  return `color-mix(in srgb, ${setHue(id)} ${pct}%, var(--surface))`
}

const PATHS: Record<Kind, string> = {
  exam: 'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4M7 14h4M7 17h7',
  sld: 'M12 2v4M5 6h14M7 6v4M17 6v4M12 6v6M4 10h6M14 10h6M12 12v3M8 15h8M8 15v6M16 15v6',
  solar: 'M4 19l2-10h12l2 10zM5 14h14M10 9l-1 10M14 9l1 10M12 3v2M5 4.5l1.5 1.5M19 4.5L17.5 6',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
  list: 'M9 4h6v3H9zM7 5H5v16h14V5h-2M8 11h8M8 15h8M8 19h5',
  helmet: 'M3 17h18M5 17a7 7 0 0 1 14 0M12 6v5M9 7.5v4M15 7.5v4M3 17v2h18v-2',
  cable: 'M4 4v5a4 4 0 0 0 8 0V7a3 3 0 0 1 6 0v13M2 4h4M16 20h4M10 4V2M6 4V2',
  all: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
}

export default function SetIcon({ id, size = 56, color }: { id?: string; size?: number; color?: string }) {
  const kind: Kind = (id && KIND[id]) || 'all'
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color || setHue(id)} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[kind]} />
    </svg>
  )
}
