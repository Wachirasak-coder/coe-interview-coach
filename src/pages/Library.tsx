import { useLiveQuery } from 'dexie-react-hooks'
import { useRef, useState } from 'react'
import { db } from '../lib/db'
import { parseTemplatesCsv, templatesToCsv, type ParseResult } from '../lib/csv'
import readXlsxFile from 'read-excel-file/browser'
import writeXlsxFile, { type Row } from 'write-excel-file/browser'
import { CATEGORY_LABEL, type QuestionTemplate } from '../lib/types'
import { Download, Trash2, Upload } from 'lucide-react'
import { QUESTION_SETS, findSet } from '../lib/sets'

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

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 pb-24">
      <h1 className="text-2xl font-bold mb-6">คลังคำถาม ({templates?.length || 0} ข้อ)</h1>

      <div className="flex flex-wrap gap-2 mb-6">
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
        <div className="card p-4 mb-6">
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

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="ค้นหาคำถามหรือคำสำคัญ..."
        className="w-full px-4 py-2 rounded-full border mb-4"
        style={{ borderColor: 'var(--border)', background: 'var(--surface)', color: 'var(--text)' }}
      />

      <div className="flex flex-wrap gap-2 mb-4" role="group" aria-label="กรองตามชุดคำถาม">
        {[{ id: 'all', label: 'ทุกชุด' }, ...QUESTION_SETS].map((st) => (
          <button
            key={st.id}
            onClick={() => setSetFilter(st.id)}
            aria-pressed={setFilter === st.id}
            className={`chip px-3 py-1.5 ${setFilter === st.id ? 'btn-primary' : 'btn-secondary'}`}
          >
            {st.label}
          </button>
        ))}
      </div>
      <p className="text-sm mb-3" style={{ color: 'var(--text-muted)' }}>แสดง {filtered.length} ข้อ</p>

      <div className="space-y-2">
        {filtered.map((t) => (
          <TemplateRow key={t.id} t={t} />
        ))}
      </div>
    </div>
  )
}

function TemplateRow({ t }: { t: QuestionTemplate }) {
  return (
    <div className="card p-3 flex items-start justify-between gap-3">
      <div>
        <div className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
          {t.id} · {CATEGORY_LABEL[t.category]} · {t.levels.join('/')} · {t.source === 'seed' ? 'ชุดตั้งต้น' : 'เพิ่มเอง'}
          {findSet(t.set) ? ` · ${findSet(t.set)!.label}` : ''}
          {t.answer ? ' · มีแนวคำตอบ' : ''}
        </div>
        <div className="text-sm">{t.template}</div>
      </div>
      {t.source === 'user' && (
        <button onClick={() => db.templates.delete(t.id)} aria-label="ลบคำถามนี้">
          <Trash2 size={16} className="text-red-600" />
        </button>
      )}
    </div>
  )
}
