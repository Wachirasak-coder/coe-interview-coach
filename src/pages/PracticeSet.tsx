import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { db } from '../lib/db'
import { findSet } from '../lib/sets'
import { v4 as uuid } from '../lib/uuid'
import type { QuestionTemplate } from '../lib/types'

/** Position in the source file, from the last number in its ref (e.g. "... · ข้อ 12"). */
function order(t: QuestionTemplate): number {
  const nums = (t.ref || '').match(/\d+/g)
  return nums ? Number(nums[nums.length - 1]) : 1e9
}

/** Starts a practice session with every question of one question set, in the source file's order. */
export default function PracticeSet() {
  const { setId } = useParams()
  const navigate = useNavigate()
  const [status, setStatus] = useState('กำลังเตรียมชุดคำถาม...')

  useEffect(() => {
    async function run() {
      const set = findSet(setId)
      const templates = (await db.templates.toArray())
        .filter((t) => t.set === setId)
        .sort((a, b) => order(a) - order(b) || a.id.localeCompare(b.id, undefined, { numeric: true }))
      if (!set || templates.length === 0) {
        setStatus('ไม่พบชุดคำถามนี้')
        return
      }
      const id = uuid()
      await db.sessions.put({
        id,
        level: set.level,
        seed: 0,
        createdAt: Date.now(),
        items: templates.map((t) => ({
          workId: null,
          templateId: t.id,
          text: t.template,
          category: t.category,
          starred: false,
          confident: false,
          note: '',
        })),
      })
      navigate('/practice', { replace: true })
    }
    run()
  }, [setId])

  return <div className="p-8 text-center">{status}</div>
}
