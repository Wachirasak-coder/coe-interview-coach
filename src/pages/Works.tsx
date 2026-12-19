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
    <div className="max-w-5xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">ผลงานของฉัน</h1>
        <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
          {works?.length || 0} / 3 ผลงาน
        </span>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {works?.map((w) => (
          <button
            key={w.id}
            onClick={() => navigate(`/works/${w.id}`)}
            className="relative shrink-0 w-72 aspect-video rounded-2xl overflow-hidden shadow transition hover:scale-[1.04]"
            style={{ background: '#222' }}
          >
            {w.images[0] && (
              <img src={w.images[0]} className="absolute inset-0 w-full h-full object-cover" />
            )}
            <div
              className="absolute inset-0"
              style={{ background: 'linear-gradient(to top, rgba(0,0,0,.85), rgba(0,0,0,0) 60%)' }}
            />
            <div className="absolute bottom-0 left-0 right-0 p-4 text-left">
              <div className="text-white text-lg font-bold line-clamp-2">{w.title}</div>
              <div className="flex gap-1 mt-2 flex-wrap">
                {w.scopes.map((s) => (
                  <span key={s} className="chip bg-white/20 text-white">{s}</span>
                ))}
              </div>
            </div>
          </button>
        ))}

        {(works?.length || 0) < 3 && (
          <button
            onClick={addWork}
            className="shrink-0 w-72 aspect-video rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-2 hover:bg-[var(--surface-alt)]"
            style={{ borderColor: 'var(--text-muted)' }}
          >
            <Plus size={32} />
            <span className="font-semibold">เพิ่มผลงาน</span>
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
