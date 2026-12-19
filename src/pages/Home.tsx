import { useNavigate } from 'react-router-dom'
import { LEVEL_LABEL, type Level } from '../lib/types'
import { useSelectedLevel } from '../lib/appState'

const LEVELS: Level[] = ['P', 'S', 'W']
const DESC: Record<Level, string> = {
  P: 'สำหรับผู้ยื่นขอใบอนุญาตระดับภาคีพิเศษ เน้นผลงานเฉพาะด้านที่ทำจริง',
  S: 'สำหรับผู้ยื่นขอใบอนุญาตระดับสามัญ ครอบคลุมทุกขอบเขตงาน',
  W: 'สำหรับผู้ยื่นขอใบอนุญาตระดับวุฒิ เพิ่มมุมมองบริหารและนโยบาย',
}

export default function Home() {
  const [selected, setLevel] = useSelectedLevel()
  const navigate = useNavigate()

  return (
    <div
      className="min-h-full flex flex-col items-center justify-center px-6 py-16 text-center"
      style={{
        background:
          'radial-gradient(ellipse at top, var(--surface) 0%, var(--surface-alt) 55%, var(--home-gradient-end) 100%)',
      }}
    >
      <h1 className="text-3xl md:text-5xl font-medium mb-10 max-w-2xl">
        เตรียมสอบสัมภาษณ์ระดับไหนดีครับ
      </h1>

      <div className="w-full max-w-xl card p-2 flex items-center gap-2 mx-auto">
        <div className="flex-1 flex items-center gap-2 overflow-x-auto px-2">
          {LEVELS.map((lv) => (
            <button
              key={lv}
              onClick={() => setLevel(lv)}
              className={`shrink-0 rounded-full px-5 py-3 text-sm font-semibold transition ${
                selected === lv
                  ? 'text-white'
                  : 'hover:bg-[var(--surface-alt)]'
              }`}
              style={selected === lv ? { background: 'var(--primary)' } : undefined}
            >
              {LEVEL_LABEL[lv]}
            </button>
          ))}
        </div>
      </div>

      {selected && (
        <p className="mt-4 max-w-xl text-sm" style={{ color: 'var(--text-muted)' }}>
          {DESC[selected]}
        </p>
      )}

      <button
        onClick={() => selected && navigate('/works')}
        disabled={!selected}
        className="btn-primary mt-8 px-8 py-3 font-semibold rounded-full disabled:opacity-40"
      >
        {selected ? `ไปหน้าผลงาน (${LEVEL_LABEL[selected]}) →` : 'เลือกระดับใบอนุญาตก่อน'}
      </button>

      <p className="mt-10 max-w-xl text-sm" style={{ color: 'var(--text-muted)' }}>
        เลือกระดับใบอนุญาตที่จะยื่นขอ แล้วอัปโหลดผลงานเด่น 2–3 ชิ้น เพื่อสร้างคำถามฝึกซ้อม
      </p>
    </div>
  )
}
