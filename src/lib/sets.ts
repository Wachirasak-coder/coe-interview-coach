import type { Level } from './types'

export interface QuestionSet {
  id: string
  label: string
  desc: string
  level: Level
  /** short text for round badges */
  badge: string
}

export const QUESTION_SETS: QuestionSet[] = [
  { id: 'jan2569', label: 'ข้อสอบจริง ม.ค. 2569', desc: 'คำถามจริง 21 ข้อ พร้อมแนวคำตอบ', level: 'S', badge: 'ม.ค.' },
  { id: 'sld59', label: 'Single Line Diagram', desc: 'คำถามเจาะลึกจาก SLD ที่ยื่น', level: 'S', badge: 'SLD' },
  { id: 'sfk22', label: 'สรุปคำถาม สฟก.', desc: 'หม้อแปลง ระบบป้องกัน สายไฟ ล่อฟ้า', level: 'S', badge: 'สฟก' },
  { id: 'solar', label: 'Solar Cell & Solar Roof', desc: 'ครบ 5 ขอบเขตงาน', level: 'S', badge: 'PV' },
  { id: 'pakhee', label: 'ภาคีพิเศษ ถาม–ตอบ', desc: 'ผลงาน เทคนิค ความปลอดภัย กฎหมาย', level: 'P', badge: 'ภ' },
  { id: 'wutthi', label: 'สายใต้ดิน 115 kV', desc: 'คำถามระดับวุฒิวิศวกร', level: 'W', badge: 'วุฒิ' },
]

export function findSet(id: string | undefined) {
  return QUESTION_SETS.find((s) => s.id === id)
}
