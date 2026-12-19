import { useLiveQuery } from 'dexie-react-hooks'
import { useParams } from 'react-router-dom'
import { useState } from 'react'
import { db } from '../lib/db'
import { LEVEL_LABEL } from '../lib/types'

export default function PrintSession() {
  const { sessionId } = useParams<{ sessionId: string }>()
  const session = useLiveQuery(() => (sessionId ? db.sessions.get(sessionId) : undefined), [sessionId])
  const works = useLiveQuery(() => db.works.toArray(), [])
  const [includeHints, setIncludeHints] = useState(false)
  const [includeNotes, setIncludeNotes] = useState(true)
  const [starredOnly, setStarredOnly] = useState(false)
  const templates = useLiveQuery(() => db.templates.toArray(), [])

  if (!session || !works) return <div className="p-8">กำลังโหลด...</div>

  const grouped = new Map<string | null, typeof session.items>()
  for (const item of session.items) {
    if (starredOnly && !item.starred) continue
    const arr = grouped.get(item.workId) || []
    arr.push(item)
    grouped.set(item.workId, arr)
  }

  return (
    <div className="px-6 py-8 max-w-3xl mx-auto">
      <div className="no-print card p-4 mb-6 flex flex-wrap gap-4 items-center">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={includeHints} onChange={(e) => setIncludeHints(e.target.checked)} />
          รวมแนวคำตอบ
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={includeNotes} onChange={(e) => setIncludeNotes(e.target.checked)} />
          รวมคำตอบที่จดไว้
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={starredOnly} onChange={(e) => setStarredOnly(e.target.checked)} />
          เฉพาะข้อติดดาว
        </label>
        <button onClick={() => window.print()} className="btn-primary px-4 py-2">พิมพ์ / บันทึก PDF</button>
      </div>

      <header className="mb-6" style={{ fontFamily: 'Sarabun' }}>
        <h1 className="text-xl font-bold">ชุดคำถามฝึกซ้อมสัมภาษณ์ — {LEVEL_LABEL[session.level]}</h1>
        <p className="text-sm">วันที่พิมพ์: {new Date().toLocaleDateString('th-TH')}</p>
      </header>

      {Array.from(grouped.entries()).map(([workId, items]) => {
        const work = works.find((w) => w.id === workId)
        if (!work || items.length === 0) return null
        return (
          <section key={workId} className="mb-8" style={{ breakBefore: 'page', fontFamily: 'Sarabun' }}>
            <div className="flex items-center gap-3 mb-3">
              {work.images[0] && <img src={work.images[0]} className="w-20 h-20 object-cover rounded" />}
              <h2 className="text-lg font-bold">{work.title}</h2>
            </div>
            <ol className="list-decimal pl-6 space-y-3">
              {items.map((item, i) => {
                const t = templates?.find((tt) => tt.id === item.templateId)
                return (
                  <li key={i}>
                    <p>{item.text}</p>
                    {includeHints && t?.hint && <p className="text-sm italic mt-1">แนวคำตอบ: {t.hint}</p>}
                    {includeNotes && item.note && (
                      <p className="text-sm mt-1 border-l-2 pl-2" style={{ borderColor: '#999' }}>
                        คำตอบของผู้สอบ: {item.note}
                      </p>
                    )}
                  </li>
                )
              })}
            </ol>
          </section>
        )
      })}
    </div>
  )
}
