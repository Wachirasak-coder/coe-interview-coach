import { describe, expect, it } from 'vitest'
import { parseTemplatesCsv, templatesToCsv } from '../csv'

describe('parseTemplatesCsv', () => {
  it('parses a valid row', () => {
    const csv = 'id,levels,scopes,category,keywords,template,hint\nQ1,S|W,design|build,specific,transformer,ทดสอบ {project},คำแนะนำ'
    const { ok, errors } = parseTemplatesCsv(csv, 'user')
    expect(errors).toHaveLength(0)
    expect(ok).toHaveLength(1)
    expect(ok[0].levels).toEqual(['S', 'W'])
    expect(ok[0].scopes).toEqual(['design', 'build'])
  })

  it('flags an invalid level with a reason', () => {
    const csv = 'id,levels,scopes,category,keywords,template,hint\nQ1,X,all,specific,,ทดสอบ,'
    const { ok, errors } = parseTemplatesCsv(csv, 'user')
    expect(ok).toHaveLength(0)
    expect(errors).toHaveLength(1)
    expect(errors[0].reason).toMatch(/levels/)
  })

  it('flags an empty template', () => {
    const csv = 'id,levels,scopes,category,keywords,template,hint\nQ1,S,all,specific,,,'
    const { errors } = parseTemplatesCsv(csv, 'user')
    expect(errors[0].reason).toMatch(/template/)
  })

  it('accepts other valid rows even when one row is invalid', () => {
    const csv = [
      'id,levels,scopes,category,keywords,template,hint',
      'Q1,S,all,specific,,ถูกต้อง,',
      'Q2,ZZZ,all,specific,,ผิดพลาด,',
    ].join('\n')
    const { ok, errors } = parseTemplatesCsv(csv, 'user')
    expect(ok).toHaveLength(1)
    expect(errors).toHaveLength(1)
  })

  it('round-trips through templatesToCsv', () => {
    const csv = 'id,levels,scopes,category,keywords,template,hint\nQ1,S|W,all,specific,a|b,ทดสอบ,'
    const { ok } = parseTemplatesCsv(csv, 'user')
    const out = templatesToCsv(ok)
    const reparsed = parseTemplatesCsv(out, 'user')
    expect(reparsed.ok[0].levels).toEqual(['S', 'W'])
    expect(reparsed.ok[0].keywords).toEqual(['a', 'b'])
  })
})

describe('answer columns', () => {
  it('reads set, answer, evidence, ref and unverified', () => {
    const csv = [
      'id,levels,scopes,category,keywords,template,hint,set,answer,evidence,ref,unverified',
      'SLD01,S|W,all,drawing,sld,ทำไมเลือกหม้อแปลงขนาดนี้,,sld59,"บรรทัดแรก\nบรรทัดสอง",Load profile,SLD 59 ข้อ · ข้อ 1,1',
    ].join('\n')
    const { ok, errors } = parseTemplatesCsv(csv, 'seed')
    expect(errors).toHaveLength(0)
    expect(ok[0].set).toBe('sld59')
    expect(ok[0].answer).toBe('บรรทัดแรก\nบรรทัดสอง')
    expect(ok[0].evidence).toBe('Load profile')
    expect(ok[0].ref).toBe('SLD 59 ข้อ · ข้อ 1')
    expect(ok[0].unverified).toBe(true)
  })

  it('keeps old seven-column files working', () => {
    const csv = 'id,levels,scopes,category,keywords,template,hint\nQ1,S,all,specific,,ทดสอบ,'
    const { ok } = parseTemplatesCsv(csv, 'user')
    expect(ok[0].answer).toBeUndefined()
    expect(ok[0].unverified).toBeUndefined()
  })
})
