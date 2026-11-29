import { gatewayOn, llmOn, openaiOn, speechOn } from '@/lib/ai'
import { supabasePublic } from '@/lib/supabase/client'

export const runtime = 'nodejs'

export function GET() {
  const supabase = Boolean(supabasePublic())
  const llm = llmOn()
  const speech = speechOn()
  return Response.json({
    demo: !supabase && !llm && !speech,
    supabase,
    llm,
    llmVia: gatewayOn() ? 'gateway' : openaiOn() ? 'openai' : 'demo',
    speech,
    stt: speech,
  })
}
