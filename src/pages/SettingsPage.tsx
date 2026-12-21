import { useEffect, useState } from 'react'
import { db, getSettings } from '../lib/db'
import type { AppSettings } from '../lib/types'
import { useTheme } from '../lib/appState'
import { STYLES, useAppStyle } from '../lib/styles'

export default function SettingsPage() {
  const [theme, setTheme] = useTheme()
  const [style, setStyle] = useAppStyle()
  const alwaysDark = STYLES.find((s) => s.id === style)?.alwaysDark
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

      <section className="card p-5 mb-4">
        <h2 className="font-semibold mb-3">หน้าตาแอป</h2>
        <div className="grid grid-cols-2 gap-3">
          {STYLES.map((st) => {
            const on = style === st.id
            return (
              <button
                key={st.id}
                onClick={() => setStyle(st.id)}
                aria-pressed={on}
                className="flex flex-col gap-1.5 p-2 text-left"
                style={{
                  borderRadius: 14,
                  border: on ? '2px solid var(--text)' : '1px solid var(--border)',
                  background: 'var(--surface)',
                }}
              >
                <span className="h-16 rounded-[10px]" style={{ background: st.swatch }} />
                <span className="text-sm font-semibold">{st.label}</span>
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{st.desc}</span>
                {st.id === 'stories' && <span className="text-xs font-semibold">ค่าตั้งต้น</span>}
              </button>
            )
          })}
        </div>
      </section>

      <section className="card p-5 mb-4">
        <h2 className="font-semibold mb-3">โหมดสี</h2>
        {alwaysDark ? (
          <p className="text-sm m-0" style={{ color: 'var(--text-muted)' }}>สไตล์นี้เป็นพื้นมืดเสมอ โหมดสีใช้กับสตอรี่ไล่สีและสตูดิโอเทมเพลต</p>
        ) : (
          <div className="flex gap-2">
            {(['light', 'dark', 'system'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTheme(t)}
                aria-pressed={theme === t}
                className={`chip px-4 py-2 ${theme === t ? 'btn-primary' : 'btn-secondary'}`}
              >
                {t === 'light' ? 'สว่าง' : t === 'dark' ? 'มืด' : 'ตามเครื่อง'}
              </button>
            ))}
          </div>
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
