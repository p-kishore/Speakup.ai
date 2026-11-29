import { prepWithModel } from '@/lib/ai'

export const runtime = 'nodejs'

export async function POST(req: Request) {
  const body = await req.json().catch(() => null) as { day?: string; kind?: string; who?: string; topic?: string; agenda?: string } | null
  const plan = await prepWithModel({
    day: body?.day || 'Thursday',
    kind: body?.kind || 'Steering committee',
    who: body?.who || 'UK director',
    topic: body?.topic || 'The decision I need from the room',
    agenda: body?.agenda,
  })
  return Response.json(plan)
}
