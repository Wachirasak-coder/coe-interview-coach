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
