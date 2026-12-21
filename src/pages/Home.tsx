import { useNavigate } from 'react-router-dom'
import { Search, Zap, Building2, Award } from 'lucide-react'
import { LEVEL_LABEL, type Level } from '../lib/types'
import { useSelectedLevel } from '../lib/appState'

const LEVELS: Level[] = ['P', 'S', 'W']
const DESC: Record<Level, string> = {
  P: 'เน้นผลงานเฉพาะด้านที่ทำจริง',
  S: 'ผลงานเด่น 2–3 งาน ครอบคลุมทุกขอบเขตงาน',
  W: 'เพิ่มมุมมองบริหาร เศรษฐศาสตร์ และนโยบาย',
}
const ICON: Record<Level, typeof Zap> = { P: Zap, S: Building2, W: Award }
const INK: Record<Level, string> = { P: '#1C4F9C', S: '#B5541A', W: '#6A3FC7' }

export default function Home() {
  const [selected, setLevel] = useSelectedLevel()
  const navigate = useNavigate()
  const go = () => selected && navigate('/works')

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 py-8 md:py-14">
      <h1 className="text-3xl md:text-5xl font-bold leading-tight mb-6">เตรียมสอบสัมภาษณ์<br className="md:hidden" />ระดับไหนดีครับ</h1>

      {/* Capsule search bar: summary of the choice + coral go button */}
      <div className="search-pill flex items-center gap-3 pl-5 pr-2 py-2 mb-8">
        <Search size={20} style={{ color: 'var(--text-muted)' }} />
        <div className="flex-1 text-left min-w-0">
          <div className="text-sm font-semibold truncate">
            {selected ? LEVEL_LABEL[selected] : 'เลือกระดับใบอนุญาต'}
          </div>
          <div className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
            ระดับ · ขอบเขตงาน · ผลงานเด่น 2–3 งาน
          </div>
        </div>
        <button
          onClick={go}
          disabled={!selected}
          aria-label="ไปหน้าผลงาน"
          className="w-12 h-12 rounded-full grid place-items-center shrink-0 disabled:opacity-40"
          style={{ background: 'var(--primary-gradient)', color: 'var(--on-primary)' }}
        >
          <Search size={20} />
        </button>
      </div>

      <h2 className="text-lg font-semibold mb-3">ระดับใบอนุญาต</h2>
      <div className="grid gap-3">
        {LEVELS.map((lv) => {
          const Icon = ICON[lv]
          const on = selected === lv
          return (
            <button
              key={lv}
              onClick={() => setLevel(lv)}
              aria-pressed={on}
              className="card flex items-center gap-4 p-3 text-left hover:shadow-md"
              style={on ? { borderColor: 'var(--primary)', boxShadow: '0 0 0 1px var(--primary)' } : undefined}
            >
              <span className="w-14 h-14 rounded-xl grid place-items-center shrink-0" style={{ background: `color-mix(in srgb, ${INK[lv]} 14%, var(--surface))`, color: `color-mix(in srgb, ${INK[lv]} 75%, var(--text))` }}>
                <Icon size={26} />
              </span>
              <span className="min-w-0">
                <span className="block font-semibold">{LEVEL_LABEL[lv]}</span>
                <span className="block text-sm" style={{ color: 'var(--text-muted)' }}>{DESC[lv]}</span>
              </span>
            </button>
          )
        })}
      </div>

      <button
        onClick={go}
        disabled={!selected}
        className="btn-primary w-full mt-6 py-3.5 font-semibold disabled:opacity-40"
      >
        {selected ? 'ไปต่อ เพิ่มผลงาน' : 'เลือกระดับใบอนุญาตก่อน'}
      </button>

      <p className="mt-6 text-sm" style={{ color: 'var(--text-muted)' }}>
        เลือกระดับใบอนุญาตที่จะยื่นขอ แล้วอัปโหลดผลงานเด่น 2–3 ชิ้น เพื่อสร้างคำถามฝึกซ้อม
      </p>
    </div>
  )
}
