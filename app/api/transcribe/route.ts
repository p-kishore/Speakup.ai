import { transcribe } from 'ai'
import { openaiProvider } from '@/lib/ai'
import { synthesizeTimestamps } from '@/lib/scoring'
import type { WordStamp } from '@/lib/types'

export const runtime = 'nodejs'

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null)
  if (!form) return Response.json({ error: 'Expected audio.' }, { status: 400 })
  const file = form.get('audio')
  const clientTranscript = String(form.get('transcript') || '').slice(0, 8000)
  const duration = Number(form.get('duration') || 0)
  const provider = openaiProvider()

  if (file instanceof File && file.size > 0 && file.size < 12_000_000 && provider) {
    try {
      const audio = new Uint8Array(await file.arrayBuffer())
      const result = await transcribe({
        model: provider.transcription(process.env.OPENAI_TRANSCRIBE_MODEL || 'whisper-1'),
        audio,
        timestampGranularities: ['word'],
      })
      const words: WordStamp[] = (result.words || []).map((w) => ({
        word: w.text,
        start: w.startSecond,
        end: w.endSecond,
      }))
      const text = result.text || clientTranscript
      return Response.json({
        text,
        words: words.length ? words : synthesizeTimestamps(text, duration || result.durationInSeconds),
        source: 'ai' as const,
        durationSec: result.durationInSeconds || duration,
      })
    } catch (error) {
      console.error('Transcription failed', error instanceof Error ? error.message : error)
    }
  }

  if (clientTranscript.trim()) {
    return Response.json({
      text: clientTranscript.trim(),
      words: synthesizeTimestamps(clientTranscript, duration),
      source: 'browser' as const,
      durationSec: duration,
    })
  }

  return Response.json({ text: '', words: [], source: 'empty' as const, durationSec: duration })
}
