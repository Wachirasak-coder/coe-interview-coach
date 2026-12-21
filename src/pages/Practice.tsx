import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useMemo, useState } from 'react'
import { db, getSettings } from '../lib/db'
import { CATEGORY_LABEL } from '../lib/types'
import { Link } from 'react-router-dom'
import { findSet } from '../lib/sets'

const GENERIC_HINT =
  'โครงตอบ: 1) ที่มา/บริบทของผลงาน 2) หลักการหรือการคำนวณที่ใช้ 3) มาตรฐานที่อ้างอิง 4) ผลลัพธ์ที่เกิดขึ้นจริงในงาน'

type Filter = 'all' | 'starred' | 'unanswered'

export default function Practice() {
  const sessions = useLiveQuery(() => db.sessions.orderBy('createdAt').reverse().toArray(), [])
  const session = sessions?.[0]
  const works = useLiveQuery(() => db.works.toArray(), [])
  const templates = useLiveQuery(() => db.templates.toArray(), [])
  const [filter, setFilter] = useState<Filter>('all')
  const [workFilter, setWorkFilter] = useState<string | 'all'>('all')
  const [idx, setIdx] = useState(0)
  const [showHint, setShowHint] = useState(false)
  const [timeLeft, setTimeLeft] = useState(180)
  const [running, setRunning] = useState(false)

  const items = useMemo(() => {
    if (!session) return []
    let arr = session.items.map((it, i) => ({ ...it, i }))
    if (workFilter !== 'all') arr = arr.filter((it) => it.workId === workFilter)
    if (filter === 'starred') arr = arr.filter((it) => it.starred)
    if (filter === 'unanswered') arr = arr.filter((it) => !it.note)
    return arr
  }, [session, filter, workFilter])

  useEffect(() => {
    getSettings().then((s) => setTimeLeft(s.timerSeconds))
  }, [])

  useEffect(() => {
    if (!running) return
    if (timeLeft <= 0) return
    const t = setTimeout(() => setTimeLeft((v) => v - 1), 1000)
    return () => clearTimeout(t)
  }, [running, timeLeft])

  useEffect(() => {
    setIdx(0)
    setShowHint(false)
    getSettings().then((s) => setTimeLeft(s.timerSeconds))
    setRunning(false)
  }, [filter, workFilter])

  if (!sessions || sessions.length === 0 || !session) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4">ยังไม่มีชุดคำถามให้ซ้อม</p>
        <Link to="/works" className="btn-primary px-4 py-2 inline-block">ไปเพิ่มผลงาน</Link>
      </div>
    )
  }

  const current = items[idx]
  const template = templates?.find((t) => t.id === current?.templateId)
  const workTitle = works?.find((w) => w.id === current?.workId)?.title

  const next = () => {
    setIdx((v) => Math.min(v + 1, items.length - 1))
    setShowHint(false)
    getSettings().then((s) => setTimeLeft(s.timerSeconds))
    setRunning(false)
  }

  const updateItem = async (patch: Partial<typeof current>) => {
    if (!current) return
    const items2 = [...session.items]
    items2[current.i] = { ...items2[current.i], ...patch }
    await db.sessions.update(session.id, { items: items2 })
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-8 pb-24">
      <div className="flex flex-wrap gap-2 mb-6 no-print">
        {(['all', 'starred', 'unanswered'] as Filter[]).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`chip px-3 py-1.5 ${filter === f ? 'btn-primary' : 'btn-secondary'}`}
          >
            {f === 'all' ? 'ทั้งหมด' : f === 'starred' ? 'ติดดาว' : 'ยังไม่ได้ตอบ'}
          </button>
        ))}
        <select
          value={workFilter}
          onChange={(e) => setWorkFilter(e.target.value)}
          className="chip btn-secondary px-3 py-1.5"
        >
          <option value="all">ทุกผลงาน</option>
          {works?.map((w) => (
            <option key={w.id} value={w.id}>{w.title}</option>
          ))}
        </select>
      </div>

      {!current ? (
        <p className="text-center">ไม่มีคำถามตามตัวกรองนี้</p>
      ) : (
        <div className="text-center">
          <p className="text-sm mb-2" style={{ color: 'var(--text-muted)' }}>
            {[workTitle || findSet(template?.set)?.label, CATEGORY_LABEL[current.category], `ข้อ ${idx + 1}/${items.length}`]
              .filter(Boolean)
              .join(' · ')}
          </p>
          <div
            className="text-2xl font-bold mb-6 min-h-24 flex items-center justify-center px-4"
          >
            {current.text}
          </div>

          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="text-xl font-mono" style={{ color: timeLeft <= 30 ? '#E65100' : 'var(--text)' }}>
              {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
            </div>
            <button onClick={() => setRunning((v) => !v)} className="btn-secondary px-3 py-1.5 text-sm">
              {running ? 'หยุด' : 'เริ่มจับเวลา'}
            </button>
          </div>

          <textarea
            value={current.note}
            onChange={(e) => updateItem({ note: e.target.value })}
            placeholder="จดคำตอบของท่านที่นี่..."
            className="w-full h-28 p-3 rounded-xl border mb-4"
            style={{ borderColor: 'var(--border)', background: 'var(--surface)', color: 'var(--text)' }}
          />

          {showHint ? (
            <div className="text-left mb-4 text-sm p-4 flex flex-col gap-2" style={{ background: 'var(--panel)', borderRadius: 'var(--radius)' }}>
              <strong style={{ color: 'var(--accent-text)' }}>แนวคำตอบ</strong>
              <p className="answer-text m-0 leading-relaxed">{template?.answer || template?.hint || GENERIC_HINT}</p>
              {template?.evidence && (
                <p className="m-0 leading-relaxed"><strong>หลักฐานที่ควรหยิบยก:</strong> {template.evidence}</p>
              )}
              {template?.ref && (
                <p className="m-0 text-xs" style={{ color: 'var(--text-muted)' }}>
                  ที่มา: {template.ref}
                  {template.unverified ? ' · จากไฟล์ต้นฉบับ ยังไม่ได้ตรวจเทียบมาตรฐาน' : ''}
                </p>
              )}
            </div>
          ) : (
            <button onClick={() => setShowHint(true)} className="btn-secondary px-4 py-2 mb-4">
              ดูแนวคำตอบ
            </button>
          )}

          <div className="flex flex-wrap justify-center gap-2">
            <button
              onClick={() => updateItem({ starred: !current.starred })}
              className={`chip px-4 py-2 ${current.starred ? 'btn-primary' : 'btn-secondary'}`}
            >
              ★ ยังไม่มั่นใจ
            </button>
            <button
              onClick={() => updateItem({ confident: true })}
              className={`chip px-4 py-2 ${current.confident ? 'btn-primary' : 'btn-secondary'}`}
            >
              ✓ มั่นใจ
            </button>
            <button onClick={next} className="btn-primary px-6 py-2">ข้อถัดไป →</button>
          </div>
        </div>
      )}
    </div>
  )
}
