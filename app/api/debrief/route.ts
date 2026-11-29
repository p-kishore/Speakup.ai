import { debriefWithModel } from '@/lib/ai'
import type { ScoreResult } from '@/lib/types'

export const runtime = 'nodejs'

export async function POST(req: Request) {
  const body = await req.json().catch(() => null) as { transcript?: string; score?: ScoreResult | null; scenario?: string } | null
  const debrief = await debriefWithModel({
    transcript: body?.transcript || '',
    score: body?.score || null,
    scenario: body?.scenario || 'Rehearsal',
  })
  return Response.json(debrief)
}
