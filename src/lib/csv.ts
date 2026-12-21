import Papa from 'papaparse'
import type { Category, Level, QuestionTemplate, Scope } from './types'

const LEVELS: Level[] = ['P', 'S', 'W']
const SCOPES: Scope[] = ['plan', 'design', 'build', 'inspect', 'operate']
const CATEGORIES: Category[] = [
  'overview', 'drawing', 'testing', 'safety', 'ethics', 'specific', 'theory', 'management',
]

export const CSV_COLUMNS = [
  'id', 'levels', 'scopes', 'category', 'keywords', 'template', 'hint', 'set', 'answer', 'evidence', 'ref', 'unverified',
]

export interface ParseResult {
  ok: QuestionTemplate[]
  errors: { row: number; reason: string; raw: Record<string, string> }[]
}

function splitPipe(s: string): string[] {
  return s.split('|').map((x) => x.trim()).filter(Boolean)
}

export function parseTemplateRow(
  raw: Record<string, string>,
  rowIndex: number,
  source: 'seed' | 'user'
): { template: QuestionTemplate | null; error?: string } {
  const id = (raw.id || '').trim() || `U${Date.now()}_${rowIndex}`
  const levelsRaw = splitPipe((raw.levels || '').toUpperCase())
  const levels = levelsRaw.filter((l): l is Level => (LEVELS as string[]).includes(l))
  if (levels.length === 0) return { template: null, error: 'คอลัมน์ levels ไม่ถูกต้อง (ต้องมี P, S หรือ W)' }

  const scopesRaw = (raw.scopes || '').trim().toLowerCase()
  let scopes: Scope[] | 'all' = 'all'
  if (scopesRaw && scopesRaw !== 'all') {
    const parsed = splitPipe(scopesRaw).filter((s): s is Scope => (SCOPES as string[]).includes(s))
    if (parsed.length === 0) return { template: null, error: 'คอลัมน์ scopes ไม่ถูกต้อง' }
    scopes = parsed
  }

  const category = (raw.category || '').trim().toLowerCase() as Category
  if (!(CATEGORIES as string[]).includes(category)) {
    return { template: null, error: `คอลัมน์ category ไม่รู้จัก: "${raw.category}"` }
  }

  const template = (raw.template || '').trim()
  if (!template) return { template: null, error: 'คอลัมน์ template ว่างเปล่า' }

  const keywords = splitPipe((raw.keywords || '').toLowerCase())
  const hint = (raw.hint || '').trim() || undefined
  const opt = (k: string) => (raw[k] || '').trim() || undefined
  const unverified = /^(1|true|yes)$/i.test((raw.unverified || '').trim()) || undefined

  return {
    template: {
      id, levels, scopes, category, keywords, template, hint, source,
      set: opt('set'), answer: opt('answer'), evidence: opt('evidence'), ref: opt('ref'), unverified,
    },
  }
}

export function parseTemplatesCsv(csvText: string, source: 'seed' | 'user'): ParseResult {
  const parsed = Papa.parse<Record<string, string>>(csvText.replace(/^\uFEFF/, ''), {
    header: true,
    skipEmptyLines: true,
  })
  const ok: QuestionTemplate[] = []
  const errors: ParseResult['errors'] = []
  parsed.data.forEach((row, i) => {
    const { template, error } = parseTemplateRow(row, i, source)
    if (template) ok.push(template)
    else errors.push({ row: i + 2, reason: error || 'ไม่ทราบสาเหตุ', raw: row })
  })
  return { ok, errors }
}

export function templatesToCsv(templates: QuestionTemplate[]): string {
  const rows = templates.map((t) => ({
    id: t.id,
    levels: t.levels.join('|'),
    scopes: t.scopes === 'all' ? 'all' : t.scopes.join('|'),
    category: t.category,
    keywords: t.keywords.join('|'),
    template: t.template,
    hint: t.hint || '',
    set: t.set || '',
    answer: t.answer || '',
    evidence: t.evidence || '',
    ref: t.ref || '',
    unverified: t.unverified ? '1' : '',
  }))
  return Papa.unparse(rows, { columns: CSV_COLUMNS })
}
