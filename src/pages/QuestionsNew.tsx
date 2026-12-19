import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { db, getSettings } from '../lib/db'
import { generateSession } from '../lib/generator'
import { useSelectedLevel } from '../lib/appState'
import { v4 as uuid } from '../lib/uuid'

export default function QuestionsNew() {
  const [level] = useSelectedLevel()
  const navigate = useNavigate()
  const [status, setStatus] = useState('กำลังสร้างคำถาม...')

  useEffect(() => {
    async function run() {
      if (!level) {
        navigate('/')
        return
      }
      const works = await db.works.toArray()
      if (works.length < 2) {
        navigate('/works')
        return
      }
      const templates = await db.templates.toArray()
      const settings = await getSettings()
      const seed = Date.now() & 0xffffffff
      const items = generateSession({ level, works, perWork: settings.questionsPerWork, seed }, templates)
      const id = uuid()
      await db.sessions.put({ id, level, seed, createdAt: Date.now(), items })
      setStatus('เสร็จแล้ว')
      navigate(`/questions/${id}`, { replace: true })
    }
    run()
  }, [level])

  return <div className="p-8 text-center">{status}</div>
}
