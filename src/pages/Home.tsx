import { Link, useNavigate } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { Search, Play, ChevronRight } from 'lucide-react'
import { db } from '../lib/db'
import { LEVEL_LABEL, type Level } from '../lib/types'
import { useSelectedLevel } from '../lib/appState'
import { useAppStyle } from '../lib/styles'
import { QUESTION_SETS, type QuestionSet } from '../lib/sets'

const LEVELS: Level[] = ['P', 'S', 'W']
const SHORT: Record<Level, string> = { P: 'ภาคีพิเศษ', S: 'สามัญ', W: 'วุฒิ' }
const DESC: Record<Level, string> = {
  P: 'เน้นผลงานเฉพาะด้านที่ทำจริง',
  S: 'ผลงานเด่น 2–3 งาน ครอบคลุมทุกขอบเขตงาน',
  W: 'เพิ่มมุมมองบริหาร เศรษฐศาสตร์ และนโยบาย',
}
const CARD_BG: Record<string, string> = {
  elec20: 'linear-gradient(135deg, #0F766E, #2DD4BF)',
  jun2569: 'linear-gradient(135deg, #2563EB, #22D3EE)',
  may2569: 'linear-gradient(135deg, #16A34A, #84CC16)',
  mar2569: 'linear-gradient(135deg, #EA580C, #FACC15)',
  nov2568: 'linear-gradient(135deg, #9333EA, #EC4899)',
  wut2564: 'linear-gradient(135deg, #B91C1C, #F97316)',
  jan2569: 'linear-gradient(135deg, #FF6B6B, #F59E0B)',
  sld59: 'linear-gradient(135deg, #5A32FA, #7D2AE8)',
  sfk22: 'linear-gradient(135deg, #0E7490, #0EA5E9)',
  solar: 'linear-gradient(135deg, #00C4CC, #10A37F)',
  pakhee: 'linear-gradient(135deg, #DB2777, #F472B6)',
  wutthi: 'linear-gradient(135deg, #1F2937, #4B5563)',
}
const POSTER_BG: Record<string, string> = {
  elec20: 'linear-gradient(160deg, #0B3D38, #041A18)',
  jun2569: 'linear-gradient(160deg, #0B2A5C, #050F24)',
  may2569: 'linear-gradient(160deg, #0F3D1E, #06180C)',
  mar2569: 'linear-gradient(160deg, #5C2A06, #241002)',
  nov2568: 'linear-gradient(160deg, #3D0F5C, #180624)',
  wut2564: 'linear-gradient(160deg, #5C1010, #240606)',
  jan2569: 'linear-gradient(160deg, #6B1010, #200606)',
  sld59: 'linear-gradient(160deg, #3A3A3A, #1C1C1C)',
  sfk22: 'linear-gradient(160deg, #1D2F5C, #0D1428)',
  solar: 'linear-gradient(160deg, #6B3A00, #2A1600)',
  pakhee: 'linear-gradient(160deg, #4A2E5C, #1E1428)',
  wutthi: 'linear-gradient(160deg, #2E4A2E, #142014)',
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
  const [style] = useAppStyle()
  const navigate = useNavigate()
  const data = useSetCounts()
  const counts = data?.counts || {}
  const sets = QUESTION_SETS.filter((s) => counts[s.id])
  const go = () => selected && navigate('/works')
  const practice = (s: QuestionSet) => navigate(`/practice/set/${s.id}`)
  const count = (s: QuestionSet) => `${counts[s.id] || 0} ข้อ`

  const levelPicker = (
    <section aria-label="ระดับใบอนุญาต" className="grid gap-2">
      {LEVELS.map((lv) => {
        const on = selected === lv
        return (
          <button
            key={lv}
            onClick={() => setLevel(lv)}
            aria-pressed={on}
            className="card flex items-center gap-3 p-3 text-left"
            style={on ? { borderColor: 'var(--primary)', boxShadow: '0 0 0 1px var(--primary)' } : undefined}
          >
            <span
              className="w-11 h-11 rounded-full grid place-items-center shrink-0 text-sm font-bold"
              style={{ background: on ? 'var(--primary-gradient)' : 'var(--surface-alt)', color: on ? 'var(--on-primary)' : 'var(--text)' }}
            >
              {SHORT[lv].slice(0, 1)}
            </span>
            <span className="min-w-0">
              <span className="block font-semibold">{LEVEL_LABEL[lv]}</span>
              <span className="block text-sm" style={{ color: 'var(--text-muted)' }}>{DESC[lv]}</span>
            </span>
          </button>
        )
      })}
    </section>
  )

  const goButton = (
    <button onClick={go} disabled={!selected} className="btn-primary w-full py-3.5 font-semibold disabled:opacity-40">
      {selected ? 'ไปต่อ เพิ่มผลงานของฉัน' : 'เลือกระดับใบอนุญาตก่อน'}
    </button>
  )

  const totalLine = data ? (
    <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
      คลังคำถามทั้งหมด {data.total.toLocaleString('th-TH')} ข้อ · เลือกระดับแล้วเพิ่มผลงาน 2–3 ชิ้น เพื่อสร้างคำถามจากผลงานของคุณเอง
    </p>
  ) : null

  if (style === 'studio') {
    return (
      <div>
        <section className="px-4 md:px-6 pt-6 pb-8 text-white" style={{ background: 'var(--primary-gradient)' }}>
          <div className="max-w-3xl mx-auto flex flex-col gap-4">
            <h1 className="text-2xl md:text-4xl font-semibold text-center">วันนี้จะซ้อมชุดไหนดี</h1>
            <Link to="/library" className="h-12 rounded-full bg-white flex items-center gap-2 px-4 text-sm" style={{ color: '#5B6472' }}>
              <Search size={18} /> ค้นหาคำถาม เช่น หม้อแปลง, Solar
            </Link>
          </div>
        </section>
        <div className="max-w-3xl mx-auto px-4 md:px-6 py-6 flex flex-col gap-6">
          <div className="flex justify-between gap-2">
            {LEVELS.map((lv) => (
              <button key={lv} onClick={() => setLevel(lv)} aria-pressed={selected === lv} className="flex flex-col items-center gap-1.5 flex-1">
                <span
                  className="w-14 h-14 rounded-full grid place-items-center font-semibold text-white"
                  style={{ background: { P: '#FF6B6B', S: '#5A32FA', W: '#00A3AA' }[lv], outline: selected === lv ? '3px solid var(--text)' : 'none', outlineOffset: 2 }}
                >
                  {SHORT[lv].slice(0, 1)}
                </span>
                <span className="text-sm" style={{ fontWeight: selected === lv ? 700 : 400 }}>{SHORT[lv]}</span>
              </button>
            ))}
          </div>
          <h2 className="text-lg font-semibold">ชุดคำถามแนะนำ</h2>
          <div className="grid grid-cols-2 gap-3">
            {sets.map((s) => (
              <button key={s.id} onClick={() => practice(s)} className="text-left overflow-hidden" style={{ borderRadius: 12, background: 'var(--surface)', boxShadow: '0 1px 4px rgba(14,19,24,.12)' }}>
                <div className="h-24 p-3 text-white font-semibold leading-snug" style={{ background: CARD_BG[s.id] }}>{s.label}</div>
                <div className="px-3 py-2 text-xs" style={{ color: 'var(--text-muted)' }}>{count(s)} · {s.desc}</div>
              </button>
            ))}
          </div>
          {goButton}
          {totalLine}
        </div>
      </div>
    )
  }

  if (style === 'cinema') {
    const hero = sets[0]
    return (
      <div className="flex flex-col gap-6 pb-6">
        {hero && (
          <section
            className="px-5 md:px-10 pt-24 pb-7 flex flex-col gap-3"
            style={{ background: 'radial-gradient(120% 90% at 70% 10%, #5C0A0F, #1F0A0B 55%, #141414)' }}
          >
            <span className="text-sm font-semibold" style={{ color: 'var(--primary)' }}>ใหม่ในคลัง</span>
            <h1 className="text-4xl md:text-6xl font-bold leading-none font-head">{hero.label}</h1>
            <span className="text-sm" style={{ color: 'var(--text-muted)' }}>{count(hero)} · {LEVEL_LABEL[hero.level]} · มีแนวคำตอบ</span>
            <div className="flex gap-2 max-w-md">
              <button onClick={() => practice(hero)} className="flex-1 h-11 rounded font-semibold flex items-center justify-center gap-2" style={{ background: '#FFFFFF', color: '#141414' }}>
                <Play size={18} fill="#141414" /> เริ่มซ้อม
              </button>
              <Link to="/library" className="flex-1 h-11 rounded font-semibold grid place-items-center" style={{ background: 'rgba(109,109,110,.7)' }}>ดูคลังคำถาม</Link>
            </div>
          </section>
        )}
        <div className="px-4 md:px-10 flex flex-col gap-3">
          <h2 className="text-lg font-semibold">ชุดคำถามทั้งหมด</h2>
          <div className="row-scroll">
            {sets.map((s) => (
              <button key={s.id} onClick={() => practice(s)} className="w-32 h-44 rounded p-3 flex flex-col justify-end text-left" style={{ background: POSTER_BG[s.id] }}>
                <span className="font-semibold leading-tight font-head">{s.label}</span>
                <span className="text-xs" style={{ color: '#D2D2D2' }}>{count(s)}</span>
              </button>
            ))}
          </div>
          <h2 className="text-lg font-semibold mt-2">สร้างคำถามจากผลงานของคุณ</h2>
          {levelPicker}
          {goButton}
          {totalLine}
        </div>
      </div>
    )
  }

  if (style === 'ocean') {
    const hero = sets.find((s) => s.id === 'sld59') || sets[0]
    return (
      <div className="max-w-3xl mx-auto px-4 md:px-6 py-5 flex flex-col gap-5">
        {hero && (
          <section className="rounded-xl p-5 flex flex-col gap-2 min-h-56 justify-end" style={{ background: 'linear-gradient(120deg, #0F2B44, #134E6F 60%, #1A7FA8)' }}>
            <span className="self-start text-xs font-bold px-2 py-0.5 rounded" style={{ background: 'var(--primary)', color: 'var(--on-primary)' }}>ใหม่</span>
            <h1 className="text-3xl font-bold">{hero.label}</h1>
            <span className="text-sm" style={{ color: '#C6D3DB' }}>{count(hero)} · {LEVEL_LABEL[hero.level]} · มีแนวคำตอบและที่มา</span>
            <button onClick={() => practice(hero)} className="self-start h-11 px-5 rounded-md font-bold" style={{ background: 'var(--primary)', color: 'var(--on-primary)' }}>ซ้อมเลย</button>
          </section>
        )}
        <h2 className="text-lg font-bold">ชุดคำถาม</h2>
        <div className="row-scroll">
          {sets.map((s) => (
            <button key={s.id} onClick={() => practice(s)} className="w-44 text-left flex flex-col gap-1.5">
              <span className="h-24 rounded-lg p-3 flex items-end font-semibold" style={{ background: 'linear-gradient(135deg, #1B3A57, #0F2133)' }}>{s.label}</span>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{count(s)} · {s.desc}</span>
            </button>
          ))}
        </div>
        <h2 className="text-lg font-bold">สร้างคำถามจากผลงานของคุณ</h2>
        {levelPicker}
        {goButton}
        {totalLine}
      </div>
    )
  }

  // stories (default)
  const featured = sets[0]
  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 py-5 flex flex-col gap-5">
      <h1 className="text-2xl md:text-4xl font-bold leading-tight">เตรียมสอบสัมภาษณ์ระดับไหนดีครับ</h1>
      <div className="row-scroll" style={{ gap: 12 }}>
        {LEVELS.map((lv) => (
          <button key={lv} onClick={() => setLevel(lv)} aria-pressed={selected === lv} className="flex flex-col items-center gap-1 w-[72px]">
            <span className={selected === lv ? 'ring-grad' : ''} style={selected === lv ? undefined : { padding: 3, borderRadius: 999, background: 'var(--border)' }}>
              <span className="w-16 h-16 grid place-items-center font-bold" style={{ background: 'var(--bg)', borderRadius: 999, border: '2px solid var(--bg)' }}>{SHORT[lv].slice(0, 1)}</span>
            </span>
            <span className="text-xs" style={{ fontWeight: selected === lv ? 700 : 400 }}>{SHORT[lv]}</span>
          </button>
        ))}
        {sets.map((s) => (
          <button key={s.id} onClick={() => practice(s)} className="flex flex-col items-center gap-1 w-[72px]">
            <span className="ring-grad">
              <span className="w-16 h-16 grid place-items-center text-xs font-bold" style={{ border: '2px solid var(--bg)' }}>{s.badge}</span>
            </span>
            <span className="text-xs truncate w-full text-center">{s.label}</span>
          </button>
        ))}
      </div>
      {featured && (
        <article className="card overflow-hidden">
          <div className="flex items-center gap-2 px-3 py-2.5">
            <span className="ring-grad"><span className="w-8 h-8 grid place-items-center text-[10px] font-bold">{featured.badge}</span></span>
            <span className="font-semibold text-sm">{featured.label}</span>
            <span className="ml-auto text-xs" style={{ color: 'var(--text-muted)' }}>{count(featured)}</span>
          </div>
          <button onClick={() => practice(featured)} className="w-full aspect-[4/3] max-h-80 grid place-items-center p-8 text-center" style={{ background: 'linear-gradient(160deg, #FFF3E6, #FCE4F1 55%, #ECE8FF)', color: '#000000' }}>
            <span className="text-xl md:text-2xl font-bold leading-relaxed">{featured.desc}</span>
          </button>
          <div className="flex items-center px-3 py-3 gap-2">
            <span className="text-sm" style={{ color: 'var(--text-muted)' }}>แตะเพื่อเริ่มซ้อมชุดนี้</span>
            <ChevronRight size={18} className="ml-auto" />
          </div>
        </article>
      )}
      {levelPicker}
      {goButton}
      {totalLine}
    </div>
  )
}
