import { db } from './db'
import { parseTemplatesCsv } from './csv'
import rawCsv from '../data/questions-seed.csv?raw'

// Bump this whenever questions-seed.csv changes so existing users get the new questions.
export const SEED_VERSION = 2
const SEED_VERSION_KEY = 'coe_seed_version'

export async function seedTemplatesIfNeeded() {
  const count = await db.templates.count()
  const stored = Number(localStorage.getItem(SEED_VERSION_KEY) || 0)
  if (count > 0 && stored >= SEED_VERSION) return
  // Seed questions cannot be edited or deleted in the app, so upserting them
  // by id adds new ones without touching questions the user added.
  const { ok } = parseTemplatesCsv(rawCsv, 'seed')
  await db.templates.bulkPut(ok)
  localStorage.setItem(SEED_VERSION_KEY, String(SEED_VERSION))
}
