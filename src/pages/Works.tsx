import { useLiveQuery } from 'dexie-react-hooks'
import { useNavigate } from 'react-router-dom'
import { db } from '../lib/db'
import { Plus } from 'lucide-react'
import { v4 as uuid } from '../lib/uuid'

export default function Works() {
  const works = useLiveQuery(() => db.works.orderBy('createdAt').toArray(), [])
  const navigate = useNavigate()

  const addWork = async () => {
    if ((works?.length || 0) >= 3) return
    const id = uuid()
    await db.works.put({
      id,
      title: `ผลงานที่ ${((works?.length || 0) + 1)}`,
      scopes: [],
      fields: {},
      tags: [],
      images: [],
      createdAt: Date.now(),
    })
    navigate(`/works/${id}`)
  }

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">ผลงานของฉัน</h1>
        <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
          {works?.length || 0} / 3 ผลงาน
        </span>
      </div>

      <div className="grid gap-x-5 gap-y-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {works?.map((w) => (
          <button
            key={w.id}
            onClick={() => navigate(`/works/${w.id}`)}
            className="photo-card text-left"
          >
            <div
              className="photo relative aspect-[20/13] rounded-2xl overflow-hidden transition"
              style={{ background: 'var(--surface-alt)' }}
            >
              {w.images[0] ? (
                <img src={w.images[0]} alt="" className="absolute inset-0 w-full h-full object-cover" />
              ) : (
                <div className="absolute inset-0 grid place-items-center text-sm" style={{ color: 'var(--text-muted)' }}>
                  ยังไม่มีรูปปก
                </div>
              )}
              <span
                className="absolute top-3 left-3 rounded-full px-2.5 py-0.5 text-xs font-semibold shadow-sm"
                style={{ background: '#fff', color: '#222' }}
              >
                {w.images.length} รูป
              </span>
            </div>
            <div className="mt-2 font-semibold line-clamp-2">{w.title}</div>
            <div className="text-sm line-clamp-1" style={{ color: 'var(--text-muted)' }}>
              {w.scopes.length ? w.scopes.join(' · ') : 'ยังไม่ได้เลือกขอบเขตงาน'}
            </div>
          </button>
        ))}

        {(works?.length || 0) < 3 && (
          <button onClick={addWork} className="text-left">
            <div
              className="aspect-[20/13] rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-2 transition hover:bg-[var(--surface-alt)]"
              style={{ borderColor: 'var(--border)' }}
            >
              <Plus size={32} />
              <span className="font-semibold">เพิ่มผลงาน</span>
            </div>
          </button>
        )}
      </div>

      <div className="mt-10 flex justify-end">
        <button
          disabled={(works?.length || 0) < 2}
          onClick={() => navigate('/questions/new')}
          className="btn-primary px-6 py-3 font-semibold disabled:opacity-40 disabled:cursor-not-allowed"
        >
          สร้างคำถาม →
        </button>
      </div>
      {(works?.length || 0) < 2 && (
        <p className="text-right text-sm mt-2" style={{ color: 'var(--text-muted)' }}>
          ต้องมีผลงานอย่างน้อย 2 ชิ้นก่อนสร้างคำถาม
        </p>
      )}
    </div>
  )
}
