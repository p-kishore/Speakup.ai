import { scoreWithModel } from '@/lib/ai'
import { scoreAll } from '@/lib/scoring'
import type { WordStamp } from '@/lib/types'

export const runtime = 'nodejs'

export async function POST(req: Request) {
  const body = await req.json().catch(() => null) as {
    text?: string
    words?: WordStamp[]
    durationSec?: number
    framework?: string
  } | null
  if (!body || typeof body.text !== 'string') {
    return Response.json({ error: 'Send a transcript to score.' }, { status: 400 })
  }
  try {
    const score = await scoreWithModel({
      text: body.text.slice(0, 8000),
      words: Array.isArray(body.words) ? body.words.slice(0, 2000) : undefined,
      durationSec: typeof body.durationSec === 'number' ? body.durationSec : undefined,
      framework: body.framework,
    })
    return Response.json({ score })
  } catch {
    return Response.json({ score: scoreAll({ text: body.text || '', words: body.words, durationSec: body.durationSec, framework: body.framework }) })
  }
}
