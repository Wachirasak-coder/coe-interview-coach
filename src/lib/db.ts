import Dexie, { type Table } from 'dexie'
import type { QuestionTemplate, Work, Session, AppSettings } from './types'

export class AppDB extends Dexie {
  templates!: Table<QuestionTemplate, string>
  works!: Table<Work, string>
  sessions!: Table<Session, string>
  settings!: Table<AppSettings, string>

  constructor() {
    super('coe-interview-coach')
    this.version(1).stores({
      templates: 'id, category, source',
      works: 'id, createdAt',
      sessions: 'id, createdAt, level',
      settings: 'id',
    })
  }
}

export const db = new AppDB()

export async function getSettings(): Promise<AppSettings> {
  const s = await db.settings.get('singleton')
  if (s) return s
  const def: AppSettings = { id: 'singleton', theme: 'system', questionsPerWork: 10, timerSeconds: 180 }
  await db.settings.put(def)
  return def
}
