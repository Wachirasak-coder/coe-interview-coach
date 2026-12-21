import { useLiveQuery } from 'dexie-react-hooks'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { db } from '../lib/db'
import { CATEGORY_COLOR, CATEGORY_LABEL } from '../lib/types'
import { Printer, RefreshCw, Star } from 'lucide-react'

export default function Questions() {
  const { sessionId } = useParams<{ sessionId: string }>()
  const navigate = useNavigate()
  const sessions = useLiveQuery(() => db.sessions.orderBy('createdAt').reverse().toArray(), [])
  const session = useLiveQuery(
    () => (sessionId ? db.sessions.get(sessionId) : sessions?.[0]),
    [sessionId, sessions]
  )
  const works = useLiveQuery(() => db.works.toArray(), [])

  if (!sessions) return <div className="p-8">กำลังโหลด...</div>

  if (sessions.length === 0) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4">ยังไม่มีชุดคำถาม</p>
        <Link to="/works" className="btn-primary px-4 py-2 inline-block">ไปเพิ่มผลงาน</Link>
      </div>
    )
  }

  if (!session) return <div className="p-8">กำลังโหลด...</div>

  const workTitle = (id: string | null) => works?.find((w) => w.id === id)?.title || '-'

  const toggle = async (idx: number, key: 'starred' | 'confident') => {
    const items = [...session.items]
    items[idx] = { ...items[idx], [key]: !items[idx][key] }
    await db.sessions.update(session.id, { items })
  }

  const grouped = new Map<string | null, typeof session.items>()
  for (const item of session.items) {
    const arr = grouped.get(item.workId) || []
    arr.push(item)
    grouped.set(item.workId, arr)
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-8 pb-24">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-2">
        <h1 className="text-2xl font-bold">ชุดคำถาม ({session.items.length} ข้อ)</h1>
        <div className="flex gap-2">
          <button onClick={() => navigate('/questions/new')} className="btn-secondary px-3 py-2 flex items-center gap-1 text-sm">
            <RefreshCw size={16} /> สร้างใหม่
          </button>
          <Link to={`/print/${session.id}`} className="btn-secondary px-3 py-2 flex items-center gap-1 text-sm">
            <Printer size={16} /> พิมพ์ / PDF
          </Link>
          <Link to="/practice" className="btn-primary px-3 py-2 text-sm">เข้าโหมดซ้อม</Link>
        </div>
      </div>

      {Array.from(grouped.entries()).map(([workId, items]) => (
        <section key={workId} className="mb-8">
          <h2 className="font-semibold text-lg mb-3">{workTitle(workId)}</h2>
          <div className="space-y-3">
            {items.map((item, i) => {
              const globalIdx = session.items.indexOf(item)
              return (
                <div key={globalIdx} className="card p-4 hover:shadow-md">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span
                        className="chip mb-2 inline-flex items-center gap-1.5"
                        style={{ background: 'var(--surface-alt)', color: 'var(--text)' }}
                      >
                        <span className="w-2 h-2 rounded-full" style={{ background: CATEGORY_COLOR[item.category] }} />
                        {CATEGORY_LABEL[item.category]}
                      </span>
                      <p>{i + 1}. {item.text}</p>
                    </div>
                    <button onClick={() => toggle(globalIdx, 'starred')} aria-label="ติดดาว" className="p-1">
                      <Star
                        size={20}
                        fill={item.starred ? 'var(--primary)' : 'none'}
                        color={item.starred ? 'var(--primary)' : 'var(--text-muted)'}
                      />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}
