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
    <div className="max-w-3xl mx-auto px-6 py-12">
      <h1 className="text-3xl md:text-4xl font-bold mb-2">เตรียมสอบสัมภาษณ์ระดับไหนดีครับ</h1>
      <p className="mb-8" style={{ color: 'var(--text-muted)' }}>
        เลือกระดับใบอนุญาตที่จะยื่นขอ แล้วอัปโหลดผลงานเด่น 2–3 ชิ้น เพื่อสร้างคำถามฝึกซ้อม
      </p>
      <div className="grid gap-4 md:grid-cols-3">
        {LEVELS.map((lv) => (
          <button
            key={lv}
            onClick={() => {
              setLevel(lv)
              navigate('/works')
            }}
            className={`card p-6 text-left transition hover:scale-[1.02] border-2 ${
              selected === lv ? 'border-[var(--primary)]' : 'border-transparent'
            }`}
          >
            <div className="text-lg font-bold mb-1">{LEVEL_LABEL[lv]}</div>
            <div className="text-sm" style={{ color: 'var(--text-muted)' }}>{DESC[lv]}</div>
          </button>
        ))}
      </div>
      {selected && (
        <button
          onClick={() => navigate('/works')}
          className="btn-primary mt-8 px-6 py-3 font-semibold"
        >
          ไปหน้าผลงาน ({LEVEL_LABEL[selected]}) →
        </button>
      )}
    </div>
  )
}
