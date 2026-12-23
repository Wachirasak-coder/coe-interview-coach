import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { Search } from 'lucide-react'
import { db } from '../lib/db'
import { LEVEL_LABEL, type Level } from '../lib/types'
import { useSelectedLevel } from '../lib/appState'
import { QUESTION_SETS, type QuestionSet } from '../lib/sets'
import SetIcon, { REAL_EXAM_SETS, setTint } from '../components/SetIcon'

const LEVELS: Level[] = ['P', 'S', 'W']
const SHORT: Record<Level, string> = { P: 'ภาคีพิเศษ', S: 'สามัญ', W: 'วุฒิ' }
const DESC: Record<Level, string> = {
  P: 'เน้นผลงานเฉพาะด้านที่ทำจริง',
  S: 'ผลงานเด่น 2–3 งาน ครอบคลุมทุกขอบเขตงาน',
  W: 'เพิ่มมุมมองบริหาร เศรษฐศาสตร์ และนโยบาย',
}

function useSetCounts() {
  return useLiveQuery(async () => {
    const all = await db.templates.toArray()
    const c: Record<string, number> = {}
    for (const t of all) if (t.set) c[t.set] = (c[t.set] || 0) + 1
    return { counts: c, total: all.length }
  }, [])
}

export default function Home() {
  const [selected, setLevel] = useSelectedLevel()
  const [filter, setFilter] = useState<Level | 'all'>(selected ?? 'all')
  const navigate = useNavigate()
  const data = useSetCounts()
  const counts = data?.counts || {}
  const sets = QUESTION_SETS.filter((s) => counts[s.id] && (filter === 'all' || s.level === filter))
  const real = sets.filter((s) => REAL_EXAM_SETS.includes(s.id))
  const topics = sets.filter((s) => !REAL_EXAM_SETS.includes(s.id))
  const practice = (s: QuestionSet) => navigate(`/practice/set/${s.id}`)
  const count = (s: QuestionSet) => `${counts[s.id] || 0} ข้อ`
  const pick = (f: Level | 'all') => {
    setFilter(f)
    if (f !== 'all') setLevel(f)
  }

  const tabs: { id: Level | 'all'; label: string; badge: string }[] = [
    { id: 'all', label: 'ทั้งหมด', badge: 'ท' },
    ...LEVELS.map((lv) => ({ id: lv, label: SHORT[lv], badge: SHORT[lv].slice(0, 1) })),
  ]

  return (
    <div className="max-w-6xl mx-auto pb-6">
      <div className="px-4 md:px-6 pt-3 pb-4">
        <Link to="/library" className="search-pill max-w-2xl mx-auto flex items-center gap-3 pl-6 pr-2 py-2">
          <span className="flex-1 min-w-0 flex flex-col">
            <span className="font-semibold">ค้นหาคำถาม</span>
            <span className="text-sm truncate" style={{ color: 'var(--text-muted)' }}>หม้อแปลง · Solar · Single Line</span>
          </span>
          <span className="w-11 h-11 rounded-full grid place-items-center shrink-0" style={{ background: 'var(--primary)', color: 'var(--on-primary)' }}>
            <Search size={18} strokeWidth={3} />
          </span>
        </Link>
      </div>

      <nav aria-label="ระดับใบอนุญาต" className="flex gap-1 px-2 md:px-6 border-b" style={{ borderColor: 'var(--border)' }}>
        {tabs.map((t) => {
          const on = filter === t.id
          return (
            <button
              key={t.id}
              onClick={() => pick(t.id)}
              aria-pressed={on}
              className="flex-1 md:flex-none md:px-6 h-[68px] flex flex-col items-center justify-center gap-1.5 text-xs"
              style={{
                color: on ? 'var(--text)' : 'var(--text-muted)',
                fontWeight: on ? 600 : 400,
                borderBottom: `2px solid ${on ? 'var(--text)' : 'transparent'}`,
              }}
            >
              <span className="w-[26px] h-[26px] rounded-full grid place-items-center text-[13px] font-bold" style={{ border: '1.8px solid currentColor' }}>
                {t.badge}
              </span>
              {t.label}
            </button>
          )
        })}
      </nav>

      {filter !== 'all' && (
        <p className="px-4 md:px-6 pt-3 text-sm m-0" style={{ color: 'var(--text-muted)' }}>{LEVEL_LABEL[filter]} · {DESC[filter]}</p>
      )}

      {real.length > 0 && (
        <section className="pt-5">
          <div className="flex items-baseline justify-between px-4 md:px-6 pb-3">
            <h2 className="text-lg font-bold m-0">ข้อสอบจริงล่าสุด</h2>
            <Link to="/library" className="text-sm font-semibold underline">ดูทั้งหมด</Link>
          </div>
          <div className="row-scroll px-4 md:px-6" style={{ gap: 14 }}>
            {real.map((s) => (
              <button key={s.id} onClick={() => practice(s)} className="w-52 text-left flex flex-col gap-1.5">
                <span className="relative h-40 rounded-2xl grid place-items-center" style={{ background: setTint(s.id) }}>
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-xs font-semibold" style={{ background: 'var(--surface)', color: 'var(--text)' }}>
                    {SHORT[s.level]}
                  </span>
                  <SetIcon id={s.id} size={64} />
                </span>
                <span className="font-semibold leading-snug mt-1">{s.label}</span>
                <span className="text-sm leading-snug" style={{ color: 'var(--text-muted)' }}>{s.desc}</span>
                <span className="text-sm"><b>{count(s)}</b> · มีแนวคำตอบ</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {topics.length > 0 && (
        <section className="pt-4 px-4 md:px-6">
          <h2 className="text-lg font-bold mt-0 mb-3">ชุดตามหัวข้อ</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-3.5 gap-y-5">
            {topics.map((s) => (
              <button key={s.id} onClick={() => practice(s)} className="text-left flex flex-col gap-1.5 min-w-0">
                <span className="h-28 rounded-2xl grid place-items-center" style={{ background: setTint(s.id) }}>
                  <SetIcon id={s.id} size={52} />
                </span>
                <span className="font-semibold leading-snug mt-1">{s.label}</span>
                <span className="text-sm" style={{ color: 'var(--text-muted)' }}>{count(s)} · {SHORT[s.level]}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="mt-8 mx-4 md:mx-6 card p-5 flex flex-col gap-3">
        <h2 className="text-lg font-bold m-0">สร้างคำถามจากผลงานของคุณ</h2>
        <p className="text-sm m-0" style={{ color: 'var(--text-muted)' }}>
          {selected ? `ระดับ ${LEVEL_LABEL[selected]} · ` : ''}เพิ่มผลงาน 2–3 ชิ้น แล้วระบบจะสร้างคำถามจากผลงานของคุณเอง
        </p>
        <button onClick={() => selected && navigate('/works')} disabled={!selected} className="btn-primary w-full md:w-auto md:self-start md:px-8 py-3.5 font-semibold disabled:opacity-40">
          {selected ? 'ไปต่อ เพิ่มผลงานของฉัน' : 'เลือกระดับด้านบนก่อน'}
        </button>
        {data && (
          <p className="text-xs m-0" style={{ color: 'var(--text-muted)' }}>คลังคำถามทั้งหมด {data.total.toLocaleString('th-TH')} ข้อ</p>
        )}
      </section>
    </div>
  )
}
