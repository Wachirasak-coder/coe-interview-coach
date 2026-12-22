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

  it('has no building-inspector or building-control-law questions (removed on request)', () => {
    const removed = 'Q508 Q509 Q518 Q520 Q534 Q557 Q583 Q598 Q038 Q083 Q337 Q343 Q422 Q442 Q462 Q513 Q533 Q548 Q573 Q629 Q639 Q664 Q1047 Q1122 J6903 J6902 Q597'.split(' ')
    expect(ok.filter((t) => removed.includes(t.id))).toEqual([])
    expect(ok.filter((t) => /ตรวจสอบอาคาร|ในฐานะ(สามัญวิศวกร)?ผู้ตรวจสอบ|ควบคุมอาคาร/.test(t.template))).toEqual([])
  })

  it('names no outside person, chat group or member tier as a source', () => {
    expect(raw).not.toMatch(/pakorn|vvip|\[line\]|ชุดคำถามที่วิศวกรไฟฟ้าควร/i)
  })

  it('has the real-exam rounds added on 2026-12-22', () => {
    for (const set of ['nov2568', 'mar2569', 'may2569', 'jun2569', 'wut2564', 'elec20']) {
      expect(ok.filter((t) => t.set === set).length).toBeGreaterThan(10)
    }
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

  it('removes seed questions that left the CSV but keeps people\'s own', async () => {
    await db.templates.bulkPut([
      { id: 'GONE1', levels: ['S'], scopes: 'all', category: 'specific', keywords: [], template: 'ตัดออกแล้ว', source: 'seed' },
      { id: 'U2', levels: ['S'], scopes: 'all', category: 'specific', keywords: [], template: 'ของฉัน', source: 'user' },
    ])
    localStorage.setItem('coe_seed_version', '3')
    await seedTemplatesIfNeeded()
    expect(await db.templates.get('GONE1')).toBeUndefined()
    expect((await db.templates.get('U2'))?.template).toBe('ของฉัน')
  })

  it('does nothing when already on the current version', async () => {
    await db.templates.put({ id: 'Q001', levels: ['S'], scopes: 'all', category: 'overview', keywords: [], template: 'เก่า', source: 'seed' })
    localStorage.setItem('coe_seed_version', String(SEED_VERSION))
    await seedTemplatesIfNeeded()
    expect(await db.templates.count()).toBe(1)
  })
})
