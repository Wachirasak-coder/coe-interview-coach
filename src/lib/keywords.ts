// พจนานุกรมคำสำคัญ: [regex pattern (case-insensitive), tag]
export const KEYWORD_DICT: [RegExp, string][] = [
  [/หม้อแปลง|transformer/i, 'transformer'],
  [/\bSLD\b|single\s*line/i, 'sld'],
  [/\bMDB\b|ตู้เมน|ตู้จ่ายไฟหลัก/i, 'mdb'],
  [/generator|เครื่องกำเนิด/i, 'generator'],
  [/\bATS\b/i, 'ats'],
  [/\bUPS\b/i, 'ups'],
  [/ล่อฟ้า|lightning/i, 'lightning'],
  [/ต่อลงดิน|grounding|earthing|สายดิน/i, 'grounding'],
  [/solar|\bPV\b|โซลาร์|แสงอาทิตย์/i, 'solar'],
  [/\bBESS\b|แบตเตอรี่|battery/i, 'bess'],
  [/\bVFD\b|\bVSD\b|inverter|ปรับความเร็วรอบ/i, 'vfd'],
  [/capacitor|คาปาซิเตอร์|power factor|ตัวประกอบกำลัง/i, 'capacitor'],
  [/harmonic|ฮาร์มอนิก/i, 'harmonic'],
  [/relay|รีเลย์/i, 'relay'],
  [/ใต้ดิน|underground/i, 'underground'],
  [/substation|สถานีไฟฟ้า/i, 'substation'],
  [/fire\s*alarm|แจ้งเหตุเพลิงไหม้/i, 'firealarm'],
  [/\bEx\b|hazardous|พื้นที่อันตราย|ระเบิด/i, 'hazardous'],
  [/โรงพยาบาล|hospital/i, 'hospital'],
  [/data\s*center|ศูนย์ข้อมูล/i, 'datacenter'],
  [/มอเตอร์|motor/i, 'motor'],
  [/cable|สายไฟ|XLPE|สายเคเบิล/i, 'cable'],
  [/breaker|เบรกเกอร์|\bMCCB\b|\bACB\b/i, 'breaker'],
  [/switchgear|สวิตช์เกียร์/i, 'switchgear'],
  [/arc\s*flash/i, 'arcflash'],
  [/commissioning|ทดสอบรับมอบงาน/i, 'commissioning'],
]

export function extractTags(text: string): { tag: string; count: number }[] {
  const counts = new Map<string, number>()
  for (const [re, tag] of KEYWORD_DICT) {
    const matches = text.match(new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g'))
    if (matches && matches.length > 0) {
      counts.set(tag, (counts.get(tag) || 0) + matches.length)
    }
  }
  return Array.from(counts.entries())
    .filter(([, c]) => c >= 2)
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
}

const EQUIPMENT_LABEL: Record<string, string> = {
  transformer: 'หม้อแปลงไฟฟ้า', mdb: 'ตู้ MDB', generator: 'เครื่องกำเนิดไฟฟ้า',
  ats: 'ATS', ups: 'UPS', lightning: 'ระบบล่อฟ้า', grounding: 'ระบบต่อลงดิน',
  solar: 'ระบบโซลาร์เซลล์', bess: 'ระบบกักเก็บพลังงาน (BESS)', vfd: 'VFD',
  capacitor: 'ชุดคาปาซิเตอร์', relay: 'รีเลย์ป้องกัน', substation: 'สถานีไฟฟ้า',
  firealarm: 'ระบบแจ้งเหตุเพลิงไหม้', hazardous: 'อุปกรณ์ในพื้นที่อันตราย',
  motor: 'มอเตอร์ไฟฟ้า', cable: 'สายไฟฟ้า', breaker: 'เซอร์กิตเบรกเกอร์',
  switchgear: 'สวิตช์เกียร์',
}

export function topEquipmentLabel(tags: string[]): string {
  const top = tags.slice(0, 3).map((t) => EQUIPMENT_LABEL[t]).filter(Boolean)
  return top.join(', ')
}

export function extractProjectTitle(text: string): string {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean)
  for (const line of lines.slice(0, 60)) {
    if (line.length >= 10 && line.length <= 120 && /โครงการ|ผลงาน|งาน/.test(line)) {
      return line
    }
  }
  return ''
}

export function extractFields(text: string) {
  const kva = text.match(/(\d{2,5}(?:[.,]\d+)?)\s*kVA/i)?.[1]
  const voltage =
    text.match(/(\d{1,3}(?:\.\d+)?)\s*kV\b/i)?.[0] ||
    text.match(/\b(400|380|230|416)\s*V\b/)?.[0]
  const standardMatch = text.match(/วสท\.?|EIT|IEC\s?\d+|IEEE\s?\d+|NFPA\s?\d+|มอก\.?\s?\d+/)
  return {
    kva: kva || undefined,
    voltage: voltage || undefined,
    standard: standardMatch?.[0] || undefined,
  }
}
