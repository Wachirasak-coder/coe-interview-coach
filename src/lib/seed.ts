import { db } from './db'
import { parseTemplatesCsv } from './csv'
import rawCsv from '../data/questions-seed.csv?raw'

/** Raise this whenever questions-seed.csv changes, so people who already use the app get the new rows. */
export const SEED_VERSION = 3
const VERSION_KEY = 'coe_seed_version'

function storedVersion(): number {
  try {
    return Number(localStorage.getItem(VERSION_KEY) || 0)
  } catch {
    return 0
  }
}

/**
 * First run: load every seed question.
 * Later runs with a newer SEED_VERSION: add new seed questions and refresh existing seed ones by id.
 * Questions people added themselves (source "user"), works and practice sessions are never touched.
 */
export async function seedTemplatesIfNeeded() {
  const count = await db.templates.count()
  const fresh = count === 0
  if (!fresh && storedVersion() >= SEED_VERSION) return
  const { ok } = parseTemplatesCsv(rawCsv, 'seed')
  if (fresh) {
    await db.templates.bulkPut(ok)
  } else {
    const existing = await db.templates.bulkGet(ok.map((t) => t.id))
    const toPut = ok.filter((_t, i) => !existing[i] || existing[i]!.source === 'seed')
    await db.templates.bulkPut(toPut)
  }
  try {
    localStorage.setItem(VERSION_KEY, String(SEED_VERSION))
  } catch {
    /* storage unavailable: the merge simply runs again next time */
  }
}
