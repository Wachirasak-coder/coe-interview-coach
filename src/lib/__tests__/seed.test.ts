import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { parseTemplatesCsv } from '../csv'

describe('questions-seed.csv', () => {
  const raw = readFileSync(resolve(__dirname, '../../data/questions-seed.csv'), 'utf-8')
  const { ok, errors } = parseTemplatesCsv(raw, 'seed')

  it('parses every row without errors', () => {
    expect(errors).toEqual([])
    expect(ok.length).toBeGreaterThan(1300)
  })

  it('has unique ids', () => {
    expect(new Set(ok.map((t) => t.id)).size).toBe(ok.length)
  })
})
