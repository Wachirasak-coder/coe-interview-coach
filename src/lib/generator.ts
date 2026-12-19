import type { Category, Level, QuestionTemplate, SessionItem, Work } from './types'

export function mulberry32(seed: number) {
  let a = seed
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function matchesLevel(t: QuestionTemplate, level: Level): boolean {
  return t.levels.includes(level)
}

function matchesScope(t: QuestionTemplate, scopes: string[]): boolean {
  if (t.scopes === 'all') return true
  return t.scopes.some((s) => scopes.includes(s))
}

function fillTemplate(text: string, work: Work): string {
  const subs: Record<string, string | undefined> = {
    project: work.title || undefined,
    system: work.fields.system,
    voltage: work.fields.voltage,
    kva: work.fields.kva,
    equipment: work.fields.equipment,
    role: work.fields.role,
    standard: work.fields.standard,
  }
  let out = text
  for (const [key, val] of Object.entries(subs)) {
    const token = `{${key}}`
    if (!out.includes(token)) continue
    if (val && val.trim()) {
      out = out.split(token).join(val.trim())
    } else {
      // natural fallback removal
      out = out
        .split(`ขนาด ${token} kVA`).join('ขนาดที่เลือก')
        .split(`ผลงาน ${token}`).join('ผลงานนี้')
        .split(token).join(key === 'project' ? 'ผลงานนี้' : '')
    }
  }
  return out.replace(/\s{2,}/g, ' ').replace(/\s+([,.?])/g, '$1').trim()
}

function scoreTemplate(
  t: QuestionTemplate,
  work: Work,
  rand: () => number
): number {
  const haystack = new Set([...(work.tags || [])])
  const kwHit = t.keywords.length === 0 ? 0.5 : t.keywords.filter((k) => haystack.has(k)).length * 3
  const overviewBonus = t.category === 'overview' ? 2 : 0
  return kwHit + overviewBonus + rand() * 1
}

interface GenOptions {
  level: Level
  works: Work[]
  perWork?: number
  seed?: number
}

export function generateSession(opts: GenOptions, templates: QuestionTemplate[]): SessionItem[] {
  const { level, works } = opts
  const perWork = opts.perWork ?? 10
  const seed = opts.seed ?? Date.now() & 0xffffffff
  const rand = mulberry32(seed)

  const pool = templates.filter((t) => matchesLevel(t, level))
  const usedIds = new Set<string>()
  const items: SessionItem[] = []

  for (const work of works) {
    const candidates = pool.filter(
      (t) => t.category !== 'theory' && matchesScope(t, work.scopes) && !usedIds.has(t.id)
    )
    const scored = candidates
      .map((t) => ({ t, score: scoreTemplate(t, work, rand) }))
      .sort((a, b) => b.score - a.score)

    const picked: QuestionTemplate[] = []
    const pickFirst = (pred: (t: QuestionTemplate) => boolean, n: number) => {
      for (const { t } of scored) {
        if (picked.length >= n) break
        if (picked.includes(t)) continue
        if (pred(t)) picked.push(t)
      }
    }
    // required minimums
    pickFirst((t) => t.category === 'overview', 2)
    if (!picked.some((t) => t.category === 'drawing')) {
      pickFirst((t) => t.category === 'drawing', picked.length + 1)
    }
    if (!picked.some((t) => t.category === 'safety' || t.category === 'ethics')) {
      pickFirst((t) => t.category === 'safety' || t.category === 'ethics', picked.length + 1)
    }
    if (level === 'W') {
      let mgmtCount = picked.filter((t) => t.category === 'management').length
      for (const { t } of scored) {
        if (mgmtCount >= 2) break
        if (picked.includes(t)) continue
        if (t.category === 'management') {
          picked.push(t)
          mgmtCount++
        }
      }
    }
    // fill rest by score (overview quota is already satisfied above, so skip
    // further overview picks here — otherwise it dominates every slot, since
    // it always carries the highest score bonus)
    const theoryReserved = 1
    const targetWorkQ = Math.max(1, perWork - theoryReserved)
    for (const { t } of scored) {
      if (picked.length >= targetWorkQ) break
      if (t.category === 'overview') continue
      if (!picked.includes(t)) picked.push(t)
    }
    // fallback if pool too small
    if (picked.length < targetWorkQ) {
      const fallback = pool.filter(
        (t) => t.scopes === 'all' && t.category !== 'theory' && !usedIds.has(t.id) && !picked.includes(t)
      )
      for (const t of fallback) {
        if (picked.length >= targetWorkQ) break
        picked.push(t)
      }
    }

    // theory/ethics slice (10%): prefer strict "theory" questions first so the
    // mix reliably includes fundamentals, with ethics filling any remaining slots
    const theoryOnlyPool = pool.filter(
      (t) => t.category === 'theory' && !usedIds.has(t.id) && !picked.includes(t)
    )
    const ethicsPool = pool.filter(
      (t) => t.category === 'ethics' && !usedIds.has(t.id) && !picked.includes(t)
    )
    const theoryPicked: QuestionTemplate[] = []
    for (const t of [...theoryOnlyPool].sort(() => rand() - 0.5)) {
      if (theoryPicked.length >= theoryReserved) break
      theoryPicked.push(t)
    }
    for (const t of [...ethicsPool].sort(() => rand() - 0.5)) {
      if (theoryPicked.length >= theoryReserved) break
      theoryPicked.push(t)
    }

    const order: Category[] = ['overview', 'drawing', 'specific', 'testing', 'safety', 'ethics', 'management', 'theory']
    const all = [...picked, ...theoryPicked]
    all.sort((a, b) => order.indexOf(a.category) - order.indexOf(b.category))

    for (const t of all) {
      usedIds.add(t.id)
      items.push({
        workId: work.id,
        templateId: t.id,
        text: fillTemplate(t.template, work),
        category: t.category,
        starred: false,
        confident: false,
        note: '',
      })
    }
  }

  return items
}
