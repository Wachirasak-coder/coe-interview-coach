import { useLiveQuery } from 'dexie-react-hooks'
import { useNavigate, useParams } from 'react-router-dom'
import { useRef, useState } from 'react'
import { db } from '../lib/db'
import { extractPdfText } from '../lib/pdf'
import { extractFields, extractProjectTitle, extractTags, topEquipmentLabel } from '../lib/keywords'
import { SCOPE_LABEL, type Scope } from '../lib/types'
import { Trash2, Upload } from 'lucide-react'

const SCOPES: Scope[] = ['plan', 'design', 'build', 'inspect', 'operate']

async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

async function resizeImage(file: File, maxSide = 1600): Promise<string> {
  const dataUrl = await fileToDataUrl(file)
  const img = new Image()
  await new Promise((res, rej) => {
    img.onload = res
    img.onerror = rej
    img.src = dataUrl
  })
  const scale = Math.min(1, maxSide / Math.max(img.width, img.height))
  if (scale >= 1) return dataUrl
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(img.width * scale)
  canvas.height = Math.round(img.height * scale)
  const ctx = canvas.getContext('2d')!
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.85)
}

export default function WorkEdit() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const work = useLiveQuery(() => (id ? db.works.get(id) : undefined), [id])
  const [pdfStatus, setPdfStatus] = useState<string>('')
  const pdfInputRef = useRef<HTMLInputElement>(null)
  const imgInputRef = useRef<HTMLInputElement>(null)

  if (!work) return <div className="p-8">กำลังโหลด...</div>

  const update = (patch: Partial<typeof work>) => db.works.update(work.id, patch)

  const toggleScope = (s: Scope) => {
    const has = work.scopes.includes(s)
    update({ scopes: has ? work.scopes.filter((x) => x !== s) : [...work.scopes, s] })
  }

  const onPdf = async (file: File) => {
    setPdfStatus('กำลังอ่านไฟล์ PDF...')
    try {
      const text = await extractPdfText(file)
      if (text.trim().length < 200) {
        setPdfStatus('ไฟล์นี้อาจเป็นภาพสแกน กรุณากรอกฟอร์มเอง')
      } else {
        setPdfStatus('อ่านไฟล์สำเร็จ เติมฟอร์มให้อัตโนมัติแล้ว กรุณาตรวจสอบ')
      }
      const tagsResult = extractTags(text)
      const tags = tagsResult.map((t) => t.tag)
      const fields = extractFields(text)
      const title = extractProjectTitle(text) || work.title
      const equipment = topEquipmentLabel(tags)
      await update({
        pdfName: file.name,
        pdfText: text,
        tags,
        title,
        fields: { ...work.fields, ...fields, equipment: equipment || work.fields.equipment },
      })
    } catch (e) {
      console.error('PDF extraction failed:', e)
      setPdfStatus('อ่านไฟล์ไม่สำเร็จ กรุณากรอกฟอร์มเอง')
    }
  }

  const onImages = async (files: FileList) => {
    const room = 12 - work.images.length
    const arr = Array.from(files).slice(0, Math.max(0, room))
    const resized = await Promise.all(arr.map((f) => resizeImage(f)))
    await update({ images: [...work.images, ...resized] })
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-8 pb-24">
      <button onClick={() => navigate('/works')} className="text-sm mb-4" style={{ color: 'var(--primary)' }}>
        ← กลับไปหน้าผลงาน
      </button>

      <input
        value={work.title}
        onChange={(e) => update({ title: e.target.value })}
        className="text-2xl font-bold w-full bg-transparent border-b pb-2 mb-6 outline-none"
        placeholder="ชื่อผลงาน"
      />

      <section className="card p-5 mb-6">
        <h2 className="font-semibold mb-3">ไฟล์รายงานผลงาน (PDF)</h2>
        <input
          ref={pdfInputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && onPdf(e.target.files[0])}
        />
        <button onClick={() => pdfInputRef.current?.click()} className="btn-secondary px-4 py-2 flex items-center gap-2">
          <Upload size={16} /> {work.pdfName || 'เลือกไฟล์ PDF'}
        </button>
        {pdfStatus && <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>{pdfStatus}</p>}
      </section>

      <section className="card p-5 mb-6">
        <h2 className="font-semibold mb-3">รูปผลงาน ({work.images.length}/12)</h2>
        <div className="grid grid-cols-3 gap-0.5">
          {work.images.map((img, i) => (
            <div key={i} className="relative aspect-square group">
              <img src={img} className="w-full h-full object-cover" />
              <button
                onClick={() => update({ images: work.images.filter((_, idx) => idx !== i) })}
                className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 opacity-0 group-hover:opacity-100"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
          {work.images.length < 12 && (
            <button
              onClick={() => imgInputRef.current?.click()}
              className="aspect-square flex items-center justify-center border-2 border-dashed"
              style={{ borderColor: 'var(--text-muted)' }}
            >
              <Upload size={20} />
            </button>
          )}
        </div>
        <input
          ref={imgInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => e.target.files && onImages(e.target.files)}
        />
      </section>

      <section className="card p-5 mb-6">
        <h2 className="font-semibold mb-3">ขอบเขตงาน (เลือกได้หลายข้อ)</h2>
        <div className="flex flex-wrap gap-2">
          {SCOPES.map((s) => (
            <button
              key={s}
              onClick={() => toggleScope(s)}
              className={`chip px-3 py-1.5 border ${work.scopes.includes(s) ? 'btn-primary' : 'btn-secondary'}`}
            >
              {SCOPE_LABEL[s]}
            </button>
          ))}
        </div>
      </section>

      <section className="card p-5 mb-6 grid gap-4 sm:grid-cols-2">
        <h2 className="font-semibold sm:col-span-2">รายละเอียดผลงาน (ปรับแก้ได้)</h2>
        <Field label="ระบบ/งาน" value={work.fields.system} onChange={(v) => update({ fields: { ...work.fields, system: v } })} />
        <Field label="ระดับแรงดัน" value={work.fields.voltage} onChange={(v) => update({ fields: { ...work.fields, voltage: v } })} />
        <Field label="ขนาด (kVA)" value={work.fields.kva} onChange={(v) => update({ fields: { ...work.fields, kva: v } })} />
        <Field label="อุปกรณ์หลัก" value={work.fields.equipment} onChange={(v) => update({ fields: { ...work.fields, equipment: v } })} />
        <Field label="บทบาทของท่าน" value={work.fields.role} onChange={(v) => update({ fields: { ...work.fields, role: v } })} />
        <Field label="มาตรฐานอ้างอิง" value={work.fields.standard} onChange={(v) => update({ fields: { ...work.fields, standard: v } })} />
      </section>

      {work.tags.length > 0 && (
        <section className="card p-5 mb-6">
          <h2 className="font-semibold mb-3">คำสำคัญที่พบในไฟล์</h2>
          <div className="flex flex-wrap gap-2">
            {work.tags.map((t) => (
              <span key={t} className="chip btn-secondary px-3 py-1 flex items-center gap-1">
                {t}
                <button onClick={() => update({ tags: work.tags.filter((x) => x !== t) })}>×</button>
              </span>
            ))}
          </div>
        </section>
      )}

      <button
        onClick={async () => {
          await db.works.delete(work.id)
          navigate('/works')
        }}
        className="text-sm text-red-600 flex items-center gap-1"
      >
        <Trash2 size={14} /> ลบผลงานนี้
      </button>
    </div>
  )
}

function Field({ label, value, onChange }: { label: string; value?: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="text-sm" style={{ color: 'var(--text-muted)' }}>{label}</span>
      <input
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full px-3 py-2 rounded-lg border bg-transparent"
        style={{ borderColor: 'var(--text-muted)' }}
      />
    </label>
  )
}
