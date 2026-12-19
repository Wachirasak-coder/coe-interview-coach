import { describe, expect, it } from 'vitest'
import { extractFields, extractTags, topEquipmentLabel } from '../keywords'

describe('extractFields', () => {
  it('extracts kVA and kV from text', () => {
    const text = 'ติดตั้งหม้อแปลงไฟฟ้า 1600 kVA ระบบ 22 kV ตามมาตรฐาน วสท.'
    const fields = extractFields(text)
    expect(fields.kva).toBe('1600')
    expect(fields.voltage).toMatch(/22/)
    expect(fields.standard).toMatch(/วสท/)
  })

  it('returns undefined when nothing found', () => {
    const fields = extractFields('ไม่มีข้อมูลตัวเลขใดๆ')
    expect(fields.kva).toBeUndefined()
    expect(fields.voltage).toBeUndefined()
  })
})

describe('extractTags', () => {
  it('counts tags appearing at least twice', () => {
    const text = 'หม้อแปลง หม้อแปลง transformer MDB'
    const tags = extractTags(text).map((t) => t.tag)
    expect(tags).toContain('transformer')
    expect(tags).not.toContain('mdb')
  })

  it('sorts by frequency descending', () => {
    const text = 'หม้อแปลง หม้อแปลง หม้อแปลง MDB MDB'
    const tags = extractTags(text).map((t) => t.tag)
    expect(tags[0]).toBe('transformer')
  })
})

describe('topEquipmentLabel', () => {
  it('maps tags to Thai labels', () => {
    const label = topEquipmentLabel(['transformer', 'mdb'])
    expect(label).toContain('หม้อแปลง')
    expect(label).toContain('MDB')
  })
})
