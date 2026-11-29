import { generateSpeech } from 'ai'
import { openaiProvider } from '@/lib/ai'
import { ACCENT_HINT } from '@/lib/speech'

export const runtime = 'nodejs'

const VOICES = ['alloy', 'nova', 'shimmer', 'echo', 'fable', 'onyx'] as const

export async function POST(req: Request) {
  const body = await req.json().catch(() => null) as { text?: string; rate?: number; accent?: string } | null
  const text = (body?.text || '').trim().slice(0, 1200)
  if (!text) return Response.json({ fallback: true, reason: 'empty' })
  const provider = openaiProvider()
  if (!provider) return Response.json({ fallback: true, reason: 'demo' })
  const accent = body?.accent || 'uk'
  const voice = VOICES[Math.abs(hash(accent)) % VOICES.length]
  const rate = Math.min(1.4, Math.max(0.7, body?.rate || 1))
  try {
    const result = await generateSpeech({
      model: provider.speech(process.env.OPENAI_TTS_MODEL || 'gpt-4o-mini-tts'),
      text,
      voice,
      providerOptions: {
        openai: {
          speed: rate,
          instructions: `Speak the text in clear professional English, ${ACCENT_HINT[accent] || 'international English'}. Do not add words. Natural pace.`,
        },
      },
    })
    const bytes = result.audio.uint8Array
    return new Response(Buffer.from(bytes), {
      headers: { 'Content-Type': result.audio.mediaType || 'audio/mpeg', 'Cache-Control': 'no-store' },
    })
  } catch (error) {
    console.error('Speech failed', error instanceof Error ? error.message : error)
    return Response.json({ fallback: true, reason: 'error' })
  }
}

function hash(s: string) {
  return [...s].reduce((a, c) => a + c.charCodeAt(0), 0)
}
