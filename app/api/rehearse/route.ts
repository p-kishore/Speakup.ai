import { rehearseWithModel } from '@/lib/ai'
import type { RehearseTurn } from '@/lib/demo-ai'

export const runtime = 'nodejs'

export async function POST(req: Request) {
  const body = await req.json().catch(() => null) as {
    scenarioId?: string
    who?: string
    role?: string
    country?: string
    tone?: string
    stakes?: string
    history?: RehearseTurn[]
    userText?: string
    hostility?: number
    interruptions?: number
  } | null
  if (!body?.scenarioId) return Response.json({ error: 'Missing scenario.' }, { status: 400 })
  const reply = await rehearseWithModel({
    scenarioId: body.scenarioId,
    who: body.who || 'Alex',
    role: body.role || 'Stakeholder',
    country: body.country || 'UK',
    tone: body.tone || 'Direct',
    stakes: body.stakes || 'Medium',
    history: Array.isArray(body.history) ? body.history.slice(-8) : [],
    userText: (body.userText || '').slice(0, 2000),
    hostility: body.hostility || 1,
    interruptions: body.interruptions || 1,
  })
  return Response.json(reply)
}
