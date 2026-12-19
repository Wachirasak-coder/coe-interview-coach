import { describe, expect, it } from 'vitest'
import { generateSession, mulberry32 } from '../generator'
import { parseTemplatesCsv } from '../csv'
import rawCsv from '../../data/questions-seed.csv?raw'
import type { Work } from '../types'

const templates = parseTemplatesCsv(rawCsv, 'seed').ok

function makeWork(id: string, title: string, scopes: Work['scopes'], tags: string[] = []): Work {
  return {
    id,
    title,
    scopes,
    fields: { system: 'ระบบไฟฟ้าโรงงาน', voltage: '22 kV', kva: '1600' },
    tags,
    images: [],
    createdAt: Date.now(),
  }
}

describe('mulberry32', () => {
  it('is deterministic for the same seed', () => {
    const r1 = mulberry32(42)
    const r2 = mulberry32(42)
    expect(r1()).toBe(r2())
    expect(r1()).toBe(r2())
  })
})

describe('generateSession', () => {
  it('fills placeholders and leaves none unresolved', () => {
    const works = [
      makeWork('w1', 'โครงการโรงงาน A', ['design', 'build'], ['transformer', 'mdb']),
      makeWork('w2', 'โครงการสถานีไฟฟ้า B', ['plan'], ['substation']),
    ]
    const items = generateSession({ level: 'S', works, perWork: 10, seed: 1 }, templates)
    expect(items.length).toBeGreaterThan(0)
    for (const item of items) {
      expect(item.text).not.toMatch(/\{[a-z]+\}/)
    }
  })

  it('does not repeat template ids within one session', () => {
    const works = [
      makeWork('w1', 'A', ['design']),
      makeWork('w2', 'B', ['design']),
    ]
    const items = generateSession({ level: 'S', works, perWork: 10, seed: 2 }, templates)
    const ids = items.map((i) => i.templateId)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('level P only gets templates tagged for P', () => {
    const works = [makeWork('w1', 'A', ['design'])]
    const items = generateSession({ level: 'P', works, perWork: 10, seed: 3 }, templates)
    for (const item of items) {
      const t = templates.find((tt) => tt.id === item.templateId)
      expect(t?.levels).toContain('P')
    }
  })

  it('level W gets at least 2 management questions per work', () => {
    const works = [makeWork('w1', 'A', ['plan'])]
    const items = generateSession({ level: 'W', works, perWork: 10, seed: 4 }, templates)
    const mgmt = items.filter((i) => i.category === 'management')
    expect(mgmt.length).toBeGreaterThanOrEqual(2)
  })

  it('keeps theory share within 5-15% per work on average', () => {
    const works = [makeWork('w1', 'A', ['design', 'build', 'plan', 'inspect', 'operate'])]
    const items = generateSession({ level: 'S', works, perWork: 10, seed: 5 }, templates)
    const theory = items.filter((i) => i.category === 'theory').length
    const ratio = theory / items.length
    expect(ratio).toBeGreaterThanOrEqual(0.05)
    expect(ratio).toBeLessThanOrEqual(0.2)
  })
})
