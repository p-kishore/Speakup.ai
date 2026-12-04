import { createOpenAI } from '@ai-sdk/openai'
import { generateText, Output } from 'ai'
import { z } from 'zod'
import { beatsForEmail, demoDebrief, demoPrep, demoRewrite, demoStakeholderReply, type RehearseTurn } from './demo-ai'
import { scoreAll } from './scoring'
import type { ScoreResult, WordStamp } from './types'

export function gatewayOn() {
  return Boolean(process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN)
}

export function openaiOn() {
  return Boolean(process.env.OPENAI_API_KEY)
}

export function llmOn() {
  return gatewayOn() || openaiOn()
}

export function speechOn() {
  return openaiOn() || gatewayOn()
}

const ScoreSchema = z.object({
  structure: z.number().min(0).max(100),
  conciseness: z.number().min(0).max(100),
  clarity: z.number().min(0).max(100),
  takeaway: z.string(),
  fixes: z.array(z.object({
    cat: z.string(),
    said: z.string(),
    wrong: z.string(),
    instead: z.string(),
    right: z.string(),
    why: z.string(),
  })).max(3),
})

const RehearseSchema = z.object({
  reply: z.string(),
  interruption: z.boolean(),
  hint: z.string(),
  done: z.boolean(),
})

const RewriteSchema = z.object({
  after: z.string(),
  changes: z.array(z.object({
    k: z.string(),
    tone: z.enum(['coral', 'iris', 'mint', 'sun']),
  })).max(5),
  beats: z.array(z.object({ k: z.string(), t: z.string() })).max(4).optional(),
})

const PrepSchema = z.object({
  headline: z.string(),
  opener: z.string(),
  questions: z.array(z.string()).max(4),
  steps: z.array(z.object({ minutes: z.number(), title: z.string(), detail: z.string() })).max(6),
})

const DebriefSchema = z.object({
  headline: z.string(),
  note: z.string(),
  recoverySeconds: z.number(),
})

function languageModel() {
  if (gatewayOn()) return process.env.AI_MODEL || 'openai/gpt-5.4-mini'
  const openai = createOpenAI({ apiKey: process.env.OPENAI_API_KEY })
  return openai(process.env.OPENAI_MODEL || 'gpt-5.4-mini')
}

async function object<T>(schema: z.ZodType<T>, prompt: string): Promise<T | null> {
  if (!llmOn()) return null
  try {
    const { output } = await generateText({
      model: languageModel(),
      output: Output.object({ schema }),
      prompt,
    })
    return output
  } catch (error) {
    console.error('Speakup model call failed', error instanceof Error ? error.message : error)
    return null
  }
}

const STANCE = 'Stance: clarity, not accent erasure. Never score or comment on accent. Call voice measures delivery signals. Be specific, brief, and kind. Workplace English only.'

export async function scoreWithModel(input: { text: string; words?: WordStamp[]; durationSec?: number; framework?: string }): Promise<ScoreResult> {
  const local = scoreAll(input)
  const ai = await object(ScoreSchema, `${STANCE}
Score this spoken workplace answer. Pace, fillers and pauses are already measured, so you only judge structure, conciseness and clarity (intelligibility of the wording, never accent) from 0 to 100.
Framework hint: ${input.framework || 'none'}.
Transcript:
"""
${input.text.slice(0, 4000)}
"""
Also return up to 3 workplace grammar or phrasing fixes that would trip a listener in London, Chicago or Berlin. Each fix needs the sentence they said, the exact wrong span, a say-instead sentence, the right span, a one-sentence why, and a category.
Takeaway: one specific next action, not "great job".`)
  if (!ai) return local
  return {
    ...local,
    structure: Math.round(ai.structure),
    conciseness: Math.round(ai.conciseness),
    clarity: Math.round(ai.clarity),
    takeaway: ai.takeaway,
    fixes: ai.fixes.map((f, i) => ({
      id: `ai-${i}-${Date.now()}`,
      cat: f.cat,
      tone: 'coral',
      said: f.said,
      wrong: f.wrong,
      instead: f.instead,
      right: f.right,
      why: f.why,
      from: 'Your latest drill',
    })),
    source: 'ai',
  }
}

export async function rehearseWithModel(input: {
  scenarioId: string
  who: string
  role: string
  country: string
  tone: string
  stakes: string
  history: RehearseTurn[]
  userText: string
  hostility: number
  interruptions: number
}) {
  const fallback = demoStakeholderReply(input)
  const ai = await object(RehearseSchema, `${STANCE}
You are ${input.who}, ${input.role}, in ${input.country}. Tone: ${input.tone}. Stakes: ${input.stakes}.
Hostility dial ${input.hostility}/3. Interruption dial ${input.interruptions}/3.
Stay in character. 1 or 2 sentences. Push on the decision, the date, or a missing number. Do not coach them in this reply.
If the interruption dial is 3, or they have not given a date, set interruption true.
Set done true only after they have answered three times. Before that, ask the next question and leave done false.
History:
${input.history.map((t) => `${t.who === 'ai' ? input.who : 'User'}: ${t.text}`).join('\n')}
User just said: ${input.userText || '(silence)'}
A useful hint for the coach panel (not spoken): one sentence.`)
  if (!ai) return fallback
  return { text: ai.reply, interruption: ai.interruption, hint: ai.hint, done: ai.done, persona: input.who }
}

export async function debriefWithModel(input: { transcript: string; score: ScoreResult | null; scenario: string }) {
  const fallback = demoDebrief(input.score, (input.score?.fillersPerMin ?? 5) < 4)
  const ai = await object(DebriefSchema, `${STANCE}
Debrief a rehearsal of "${input.scenario}". Headline in 6 words. One specific fix in note. recoverySeconds is how long they took to answer the hard question, your best estimate from the words.
Transcript:
${input.transcript.slice(0, 3000)}`)
  if (!ai || !input.score) return { ...fallback, ...(ai ? { headline: ai.headline, note: ai.note, recovery: ai.recoverySeconds } : {}) }
  return {
    headline: ai.headline,
    note: ai.note,
    structure: input.score.structure,
    fillers: input.score.fillersPerMin,
    recovery: ai.recoverySeconds,
  }
}

export async function rewriteWithModel(text: string, mode: 'sentence' | 'email') {
  const fallback = demoRewrite(text)
  const ai = await object(RewriteSchema, `${STANCE}
Rewrite this ${mode === 'email' ? 'email into words they can say aloud' : 'spoken sentence'} so it leads with the answer, drops hedges, and ends with a clear ask. Keep the facts. Do not invent numbers that are not there.
If mode is email, also return beats (Headline, Why, Ask) with "/" where they should pause and **double asterisks** around the stressed word.
Text:
"""
${text.slice(0, 4000)}
"""`)
  const beats = mode === 'email' ? beatsForEmail(text) : undefined
  if (!ai) return { ...fallback, beats }
  return { ...ai, beats: mode === 'email' ? (ai.beats?.length ? ai.beats : beats) : ai.beats }
}

export async function prepWithModel(input: { day: string; kind: string; who: string; topic: string; agenda?: string }) {
  const fallback = demoPrep(input)
  const ai = await object(PrepSchema, `${STANCE}
Build a 15-minute pre-meeting rehearsal.
When: ${input.day}. Kind: ${input.kind}. Who: ${input.who}.
What they need to land: ${input.topic}
Agenda (optional):
${input.agenda || '(none)'}
Return a headline, a spoken opener, up to 3 likely questions, and 5 steps whose minutes sum to 15.`)
  if (!ai) return fallback
  return ai
}

export function openaiProvider() {
  if (openaiOn()) return createOpenAI({ apiKey: process.env.OPENAI_API_KEY })
  if (gatewayOn()) {
    return createOpenAI({
      apiKey: process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN,
      baseURL: process.env.AI_GATEWAY_BASE_URL || 'https://ai-gateway.vercel.sh/v1',
    })
  }
  return null
}
