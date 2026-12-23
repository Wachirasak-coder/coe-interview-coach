import { useLiveQuery } from 'dexie-react-hooks'
import { useRef, useState } from 'react'
import { db } from '../lib/db'
import { parseTemplatesCsv, templatesToCsv, type ParseResult } from '../lib/csv'
import readXlsxFile from 'read-excel-file/browser'
import writeXlsxFile, { type Row } from 'write-excel-file/browser'
import { CATEGORY_LABEL, type QuestionTemplate } from '../lib/types'
import { Download, Search, Trash2, Upload } from 'lucide-react'
import SetIcon, { setTint } from '../components/SetIcon'
import { QUESTION_SETS, findSet } from '../lib/sets'

const PAGE = 60
const plain = (s: string) => s.replace(/[\u200b-\u200d\ufeff]/g, '').toLowerCase()

function download(filename: string, content: string, mime = 'text/csv;charset=utf-8;') {
  const blob = new Blob(['\uFEFF' + content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export default function LibraryPage() {
  const templates = useLiveQuery(() => db.templates.toArray(), [])
  const [preview, setPreview] = useState<ParseResult | null>(null)
  const [search, setSearch] = useState('')
  const [setFilter, setSetFilter] = useState('all')
  const [limit, setLimit] = useState(PAGE)
  const fileRef = useRef<HTMLInputElement>(null)

  const q = plain(search)
  const filtered = (templates || []).filter(
    (t) =>
      (setFilter === 'all' || t.set === setFilter) &&
      (!q || plain(t.template).includes(q) || t.keywords.some((k) => k.includes(q)))
  )

  const handleFile = async (file: File) => {
    let csvText: string
    if (file.name.endsWith('.xlsx')) {
      const rows = (await readXlsxFile(file)) as unknown as unknown[][]
      const header = rows[0].map((h) => String(h ?? ''))
      const lines = rows.slice(1).map((r) =>
        header.map((_h, i) => `"${String(r[i] ?? '').replace(/"/g, '""')}"`).join(',')
      )
      csvText = [header.join(','), ...lines].join('\n')
    } else {
      csvText = await file.text()
    }
    const result = parseTemplatesCsv(csvText, 'user')
    setPreview(result)
  }

  const confirmImport = async () => {
    if (!preview) return
    await db.templates.bulkPut(preview.ok)
    setPreview(null)
  }

  const exportTemplate = async () => {
    const cell = (value: string) => ({ value, type: String })
    const rows: Row[] = [
      [cell('id'), cell('levels'), cell('scopes'), cell('category'), cell('keywords'), cell('template'), cell('hint')],
      [
        cell('U001'),
        cell('S|W'),
        cell('design|build'),
        cell('specific'),
        cell('transformer|หม้อแปลง'),
        cell('ตัวอย่างคำถามเกี่ยวกับ {project}'),
        cell('แนวคำตอบโดยย่อ'),
      ],
    ]
    await (writeXlsxFile as unknown as (r: Row[], o: { fileName: string }) => Promise<unknown>)(rows, {
      fileName: 'coe-question-template.xlsx',
    })
  }

  const setCount = (id: string) => (id === 'all' ? templates?.length || 0 : (templates || []).filter((t) => t.set === id).length)
  const shown = filtered.slice(0, limit)

  return (
    <div className="max-w-4xl mx-auto pb-24">
      <div className="px-4 md:px-6 pt-4 pb-3 flex items-center gap-2.5">
        <label className="search-pill flex-1 min-w-0 h-[52px] flex items-center gap-2.5 px-5">
          <Search size={18} strokeWidth={2.4} aria-hidden="true" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setLimit(PAGE)
            }}
            aria-label="ค้นหาคำถาม"
            placeholder="ค้นหา เช่น หม้อแปลง, SPD"
            className="flex-1 min-w-0 bg-transparent outline-none text-base"
            style={{ color: 'var(--text)' }}
          />
        </label>
      </div>

      <nav aria-label="กรองตามชุดคำถาม" className="row-scroll px-4 md:px-6 border-b" style={{ gap: 22, paddingBottom: 0, borderColor: 'var(--border)' }}>
        {[{ id: 'all', label: 'ทุกชุด' }, ...QUESTION_SETS].map((st) => {
          const on = setFilter === st.id
          return (
            <button
              key={st.id}
              onClick={() => {
                setSetFilter(st.id)
                setLimit(PAGE)
              }}
              aria-pressed={on}
              className="h-[68px] max-w-28 flex flex-col items-center justify-center gap-1.5 text-xs"
              style={{
                color: on ? 'var(--text)' : 'var(--text-muted)',
                fontWeight: on ? 600 : 400,
                borderBottom: `2px solid ${on ? 'var(--text)' : 'transparent'}`,
              }}
            >
              <span className="w-8 h-8 rounded-lg grid place-items-center" style={{ background: setTint(st.id === 'all' ? undefined : st.id, 18) }}>
                <SetIcon id={st.id === 'all' ? undefined : st.id} size={20} />
              </span>
              <span className="truncate w-full text-center">{st.label}</span>
            </button>
          )
        })}
      </nav>

      <div className="px-4 md:px-6 pt-4 pb-2 flex items-baseline justify-between gap-3">
        <h1 className="text-lg font-bold m-0">
          {setFilter === 'all' ? 'คลังคำถาม' : findSet(setFilter)?.label} · {filtered.length.toLocaleString('th-TH')} ข้อ
        </h1>
        <span className="text-xs shrink-0" style={{ color: 'var(--text-muted)' }}>จากทั้งหมด {setCount('all').toLocaleString('th-TH')}</span>
      </div>

      <div className="px-4 md:px-6 flex flex-col gap-3">
        {shown.map((t) => (
          <TemplateRow key={t.id} t={t} />
        ))}
        {filtered.length > limit && (
          <button onClick={() => setLimit(limit + PAGE)} className="btn-secondary self-center px-6 py-2.5 rounded-full font-semibold">
            แสดงเพิ่มอีก {Math.min(PAGE, filtered.length - limit)} ข้อ
          </button>
        )}
      </div>

      <details className="mx-4 md:mx-6 mt-8 card p-4">
        <summary className="font-semibold cursor-pointer">นำเข้าและส่งออกคำถาม</summary>
        <div className="flex flex-wrap gap-2 mt-3">
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.xlsx"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
          <button onClick={() => fileRef.current?.click()} className="btn-secondary px-4 py-2 flex items-center gap-2">
            <Upload size={16} /> นำเข้า CSV/Excel
          </button>
          <button onClick={exportTemplate} className="btn-secondary px-4 py-2 flex items-center gap-2">
            <Download size={16} /> ดาวน์โหลดแม่แบบ Excel
          </button>
          <button
            onClick={() => templates && download('coe-questions-export.csv', templatesToCsv(templates))}
            className="btn-secondary px-4 py-2 flex items-center gap-2"
          >
            <Download size={16} /> ส่งออกคลังทั้งหมด (CSV)
          </button>
        </div>
        {preview && (
          <div className="mt-4">
            <p className="mb-2">
              พบ {preview.ok.length} ข้อที่ถูกต้อง, {preview.errors.length} แถวมีปัญหา
            </p>
            {preview.errors.length > 0 && (
              <div className="max-h-40 overflow-y-auto text-sm mb-3">
                {preview.errors.map((e, i) => (
                  <div key={i} className="text-red-600">
                    แถวที่ {e.row}: {e.reason}
                  </div>
                ))}
              </div>
            )}
            <div className="flex gap-2">
              <button onClick={confirmImport} className="btn-primary px-4 py-2">ยืนยันนำเข้า {preview.ok.length} ข้อ</button>
              <button onClick={() => setPreview(null)} className="btn-secondary px-4 py-2">ยกเลิก</button>
            </div>
          </div>
        )}
      </details>
    </div>
  )
}

function TemplateRow({ t }: { t: QuestionTemplate }) {
  const set = findSet(t.set)
  return (
    <article className="card p-3.5 flex items-start gap-3" style={{ borderRadius: 16 }}>
      <span className="w-11 h-11 rounded-xl grid place-items-center shrink-0" style={{ background: setTint(t.set, 18) }}>
        <SetIcon id={t.set} size={24} />
      </span>
      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{set ? set.label : CATEGORY_LABEL[t.category]}</span>
        <span className="leading-relaxed">{t.template}</span>
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
          {t.id} · {t.levels.join('/')} · {t.source === 'seed' ? 'ชุดตั้งต้น' : 'เพิ่มเอง'}
          {t.answer ? ' · มีแนวคำตอบ' : ''}
        </span>
      </div>
      {t.source === 'user' && (
        <button onClick={() => db.templates.delete(t.id)} aria-label="ลบคำถามนี้" className="w-11 h-11 grid place-items-center shrink-0">
          <Trash2 size={16} className="text-red-600" />
        </button>
      )}
    </article>
  )
}
