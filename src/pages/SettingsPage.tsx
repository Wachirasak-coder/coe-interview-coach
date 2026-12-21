import { useEffect, useState } from 'react'
import { db, getSettings } from '../lib/db'
import type { AppSettings } from '../lib/types'
import { useAppearance } from '../lib/appState'
import { isDark, THEME_BY_ID, THEMES } from '../lib/themes'
import { ThemeSwatch } from '../components/ThemePicker'
import { Check } from 'lucide-react'

export default function SettingsPage() {
  const { style, mode, setStyle, setMode } = useAppearance()
  const forceDark = THEME_BY_ID[style].forceDark
  const [settings, setSettings] = useState<AppSettings | null>(null)

  useEffect(() => {
    getSettings().then(setSettings)
  }, [])

  const update = async (patch: Partial<AppSettings>) => {
    if (!settings) return
    const next = { ...settings, ...patch }
    setSettings(next)
    await db.settings.put(next)
  }

  const backup = async () => {
    const [works, sessions, templates, settingsRow] = await Promise.all([
      db.works.toArray(),
      db.sessions.toArray(),
      db.templates.toArray(),
      db.settings.toArray(),
    ])
    const data = { works, sessions, templates, settings: settingsRow, exportedAt: Date.now() }
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `coe-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const restore = async (file: File) => {
    const text = await file.text()
    const data = JSON.parse(text)
    await db.transaction('rw', db.works, db.sessions, db.templates, db.settings, async () => {
      if (data.works) await db.works.bulkPut(data.works)
      if (data.sessions) await db.sessions.bulkPut(data.sessions)
      if (data.templates) await db.templates.bulkPut(data.templates)
      if (data.settings) await db.settings.bulkPut(data.settings)
    })
    alert('กู้คืนข้อมูลสำเร็จ')
  }

  if (!settings) return null

  return (
    <div className="max-w-xl mx-auto px-6 py-8 pb-24">
      <h1 className="text-2xl font-bold mb-6">ตั้งค่า</h1>

      <section id="theme" className="card p-5 mb-4">
        <h2 className="font-semibold mb-1">หน้าตาแอป</h2>
        <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>
          เลือกสไตล์ที่ชอบ ใช้ได้ทันทีทุกหน้า (เลียนแบบโทนสีและรูปทรงเท่านั้น ไม่ใช่แอปทางการ)
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-5">
          {THEMES.map((t) => {
            const on = style === t.id
            return (
              <button
                key={t.id}
                onClick={() => setStyle(t.id)}
                aria-pressed={on}
                className="text-left p-2 rounded-xl border transition hover:shadow-md"
                style={{
                  borderColor: on ? 'var(--primary)' : 'var(--border)',
                  boxShadow: on ? '0 0 0 2px var(--primary)' : undefined,
                }}
              >
                <ThemeSwatch theme={t} dark={isDark(t, mode)} />
                <span className="flex items-center gap-1 mt-2 text-sm font-semibold">
                  {t.name}
                  {on && <Check size={14} style={{ color: 'var(--primary)' }} />}
                </span>
                <span className="block text-xs leading-snug" style={{ color: 'var(--text-muted)' }}>{t.desc}</span>
              </button>
            )
          })}
        </div>

        <h3 className="font-semibold mb-2 text-sm">โหมดสี</h3>
        <div className="flex gap-2">
          {(['light', 'dark', 'system'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setMode(t)}
              disabled={forceDark}
              className={`chip px-4 py-2 disabled:opacity-40 ${mode === t && !forceDark ? 'btn-primary' : 'btn-secondary'}`}
            >
              {t === 'light' ? 'สว่าง' : t === 'dark' ? 'มืด' : 'ตามระบบ'}
            </button>
          ))}
        </div>
        {forceDark && (
          <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
            ธีม {THEME_BY_ID[style].name} ใช้พื้นมืดเสมอ
          </p>
        )}
      </section>

      <section className="card p-5 mb-4">
        <h2 className="font-semibold mb-3">จำนวนคำถามต่อผลงาน: {settings.questionsPerWork}</h2>
        <input
          type="range"
          min={5}
          max={20}
          value={settings.questionsPerWork}
          onChange={(e) => update({ questionsPerWork: Number(e.target.value) })}
          className="w-full"
        />
      </section>

      <section className="card p-5 mb-4">
        <h2 className="font-semibold mb-3">เวลาต่อข้อในโหมดซ้อม: {Math.round(settings.timerSeconds / 60)} นาที</h2>
        <input
          type="range"
          min={60}
          max={300}
          step={60}
          value={settings.timerSeconds}
          onChange={(e) => update({ timerSeconds: Number(e.target.value) })}
          className="w-full"
        />
      </section>

      <section className="card p-5">
        <h2 className="font-semibold mb-3">สำรอง / กู้คืนข้อมูล</h2>
        <div className="flex flex-wrap gap-2">
          <button onClick={backup} className="btn-secondary px-4 py-2">ดาวน์โหลดข้อมูลสำรอง (.json)</button>
          <label className="btn-secondary px-4 py-2 cursor-pointer">
            กู้คืนจากไฟล์
            <input
              type="file"
              accept=".json"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && restore(e.target.files[0])}
            />
          </label>
        </div>
      </section>
    </div>
  )
}
