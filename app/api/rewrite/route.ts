import { rewriteWithModel } from '@/lib/ai'

export const runtime = 'nodejs'

export async function POST(req: Request) {
  const body = await req.json().catch(() => null) as { text?: string; mode?: 'sentence' | 'email' } | null
  const text = (body?.text || '').trim()
  if (!text) return Response.json({ error: 'Nothing to rewrite.' }, { status: 400 })
  const result = await rewriteWithModel(text.slice(0, 4000), body?.mode === 'email' ? 'email' : 'sentence')
  return Response.json(result)
}
