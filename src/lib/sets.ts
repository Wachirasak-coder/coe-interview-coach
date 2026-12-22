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
  { id: 'jun2569', label: 'ข้อสอบจริง มิ.ย. 2569', desc: 'สามัญ ยื่นควบคุมงาน พร้อมแนวคำตอบ', level: 'S', badge: 'มิ.ย.' },
  { id: 'may2569', label: 'ข้อสอบจริง พ.ค. 2569', desc: 'สามัญ ออกแบบและติดตั้ง พร้อมแนวคำตอบ', level: 'S', badge: 'พ.ค.' },
  { id: 'mar2569', label: 'ข้อสอบจริง มี.ค. 2569', desc: 'สามัญ ไล่ตาม Single Line และแปลน', level: 'S', badge: 'มี.ค.' },
  { id: 'jan2569', label: 'ข้อสอบจริง ม.ค. 2569', desc: 'คำถามจริง พร้อมแนวคำตอบ', level: 'S', badge: 'ม.ค.' },
  { id: 'nov2568', label: 'ข้อสอบจริง พ.ย. 2568', desc: 'สามัญ คำนวณและการป้องกัน', level: 'S', badge: 'พ.ย.' },
  { id: 'wut2564', label: 'ข้อสอบจริง วุฒิ (Single Line)', desc: 'วุฒิ ก.ค. 2564 ถามจาก SLD อย่างเดียว', level: 'W', badge: 'วุฒิ' },
  { id: 'elec20', label: 'แนวคำถามสาขาไฟฟ้า 20 ข้อ', desc: 'SLD การคำนวณ สายดิน ป้องกัน และกฎหมาย', level: 'S', badge: 'ไฟฟ้า' },
  { id: 'sld59', label: 'Single Line Diagram', desc: 'คำถามเจาะลึกจาก SLD ที่ยื่น', level: 'S', badge: 'SLD' },
  { id: 'sfk22', label: 'สรุปคำถาม สฟก.', desc: 'หม้อแปลง ระบบป้องกัน สายไฟ ล่อฟ้า', level: 'S', badge: 'สฟก' },
  { id: 'solar', label: 'Solar Cell & Solar Roof', desc: 'ครบ 5 ขอบเขตงาน', level: 'S', badge: 'PV' },
  { id: 'pakhee', label: 'ภาคีพิเศษ ถาม–ตอบ', desc: 'ผลงาน เทคนิค ความปลอดภัย กฎหมาย', level: 'P', badge: 'ภ' },
  { id: 'wutthi', label: 'สายใต้ดิน 115 kV', desc: 'คำถามระดับวุฒิวิศวกร', level: 'W', badge: 'วุฒิ' },
]

export function findSet(id: string | undefined) {
  return QUESTION_SETS.find((s) => s.id === id)
}
