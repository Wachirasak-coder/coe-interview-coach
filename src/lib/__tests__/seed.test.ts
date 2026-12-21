import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { beforeEach, describe, expect, it } from 'vitest'
import { parseTemplatesCsv } from '../csv'
import { db } from '../db'
import { SEED_VERSION, seedTemplatesIfNeeded } from '../seed'

describe('questions-seed.csv', () => {
  const raw = readFileSync(resolve(__dirname, '../../data/questions-seed.csv'), 'utf-8')
  const { ok, errors } = parseTemplatesCsv(raw, 'seed')

  it('parses every row without errors', () => {
    expect(errors).toEqual([])
    expect(ok.length).toBeGreaterThan(1500)
  })

  it('has unique ids', () => {
    expect(new Set(ok.map((t) => t.id)).size).toBe(ok.length)
  })

  it('gives every answered question a source', () => {
    expect(ok.filter((t) => t.answer && !t.ref)).toEqual([])
  })
})

describe('seedTemplatesIfNeeded', () => {
  beforeEach(async () => {
    await db.templates.clear()
    localStorage.clear()
  })

  it('loads every seed question on first run', async () => {
    await seedTemplatesIfNeeded()
    expect(await db.templates.count()).toBeGreaterThan(1500)
    expect(localStorage.getItem('coe_seed_version')).toBe(String(SEED_VERSION))
  })

  it('adds new seed questions for people on an older version and keeps their own', async () => {
    await db.templates.bulkPut([
      { id: 'Q001', levels: ['S'], scopes: 'all', category: 'overview', keywords: [], template: 'เก่า', source: 'seed' },
      { id: 'U1', levels: ['S'], scopes: 'all', category: 'specific', keywords: [], template: 'ของฉัน', source: 'user' },
    ])
    localStorage.setItem('coe_seed_version', '2')
    await seedTemplatesIfNeeded()
    expect((await db.templates.get('U1'))?.template).toBe('ของฉัน')
    expect((await db.templates.get('Q001'))?.template).not.toBe('เก่า')
    expect(await db.templates.get('SLD01')).toBeTruthy()
  })

  it('does nothing when already on the current version', async () => {
    await db.templates.put({ id: 'Q001', levels: ['S'], scopes: 'all', category: 'overview', keywords: [], template: 'เก่า', source: 'seed' })
    localStorage.setItem('coe_seed_version', String(SEED_VERSION))
    await seedTemplatesIfNeeded()
    expect(await db.templates.count()).toBe(1)
  })
})
