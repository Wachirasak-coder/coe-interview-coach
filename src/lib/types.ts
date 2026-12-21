export type Level = 'P' | 'S' | 'W'
export type Scope = 'plan' | 'design' | 'build' | 'inspect' | 'operate'
export type Category =
  | 'overview' | 'drawing' | 'testing' | 'safety' | 'ethics'
  | 'specific' | 'theory' | 'management'

export const LEVEL_LABEL: Record<Level, string> = {
  P: 'ภาคีวิศวกรพิเศษไฟฟ้า',
  S: 'สามัญวิศวกรไฟฟ้า',
  W: 'วุฒิวิศวกรไฟฟ้า',
}

export const SCOPE_LABEL: Record<Scope, string> = {
  plan: 'วางโครงการ',
  design: 'ออกแบบและคำนวณ',
  build: 'ควบคุมการสร้างและผลิต',
  inspect: 'พิจารณาตรวจสอบ',
  operate: 'อำนวยการใช้',
}

export const CATEGORY_LABEL: Record<Category, string> = {
  overview: 'ภาพรวมผลงาน',
  drawing: 'แบบและหลักการออกแบบ',
  testing: 'การทดสอบและรับมอบงาน',
  safety: 'ความปลอดภัย',
  ethics: 'จรรยาบรรณ',
  specific: 'เฉพาะทาง',
  theory: 'ทฤษฎีพื้นฐาน',
  management: 'บริหาร/นโยบาย',
}

export const CATEGORY_COLOR: Record<Category, string> = {
  overview: '#0B57D0',
  drawing: '#7C4DFF',
  testing: '#00897B',
  safety: '#E65100',
  ethics: '#C2185B',
  specific: '#5D4037',
  theory: '#546E7A',
  management: '#F9A825',
}

export interface QuestionTemplate {
  id: string
  levels: Level[]
  scopes: Scope[] | 'all'
  category: Category
  keywords: string[]
  template: string
  hint?: string
  source: 'seed' | 'user'
  /** question set id, e.g. sld59, jan2569, solar */
  set?: string
  /** full model answer from the source file */
  answer?: string
  /** evidence worth bringing up, when the source lists it */
  evidence?: string
  /** where the question and answer came from */
  ref?: string
  /** answer copied from a source file and not checked against the standards */
  unverified?: boolean
}

export interface WorkFields {
  system?: string
  voltage?: string
  kva?: string
  equipment?: string
  role?: string
  standard?: string
}

export interface Work {
  id: string
  title: string
  scopes: Scope[]
  fields: WorkFields
  tags: string[]
  pdfName?: string
  pdfText?: string
  images: string[] // object URLs backed by blobs in IndexedDB (data URLs for simplicity)
  createdAt: number
}

export interface SessionItem {
  workId: string | null
  templateId: string
  text: string
  category: Category
  starred: boolean
  confident: boolean
  note: string
}

export interface Session {
  id: string
  level: Level
  seed: number
  createdAt: number
  items: SessionItem[]
}

export interface AppSettings {
  id: 'singleton'
  theme: 'light' | 'dark' | 'system'
  questionsPerWork: number
  timerSeconds: number
}
