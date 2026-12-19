import { db } from './db'
import { parseTemplatesCsv } from './csv'
import rawCsv from '../data/questions-seed.csv?raw'

export async function seedTemplatesIfNeeded() {
  const count = await db.templates.count()
  if (count > 0) return
  const { ok } = parseTemplatesCsv(rawCsv, 'seed')
  await db.templates.bulkPut(ok)
}
