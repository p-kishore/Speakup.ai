import { scenarios } from '@/data/data'
import { emailSample, rewrites, spokenBeats } from '@/data/data2'
import type { ScoreResult } from './types'

export interface RehearseTurn {
  who: 'ai' | 'user'
  text: string
}

export function demoStakeholderReply(input: {
  scenarioId: string
  history: RehearseTurn[]
  userText: string
  hostility: number
  interruptions: number
}) {
  const sc = scenarios.find((s) => s.id === input.scenarioId) ?? scenarios[0]
  const userTurns = input.history.filter((t) => t.who === 'user').length
  const scripted = [sc.script.aiInt, sc.script.ai2]
  const said = input.userText.trim()
  const snippet = said.split(/[.!?]/)[0]?.slice(0, 72) || ''
  const hard = input.hostility >= 3 || input.interruptions >= 3
  let text: string
  let interruption = false
  if (!said) {
    text = userTurns === 0 ? sc.script.aiInt : sc.script.ai2
    interruption = userTurns === 0
  } else if (userTurns <= 1) {
    interruption = hard || userTurns === 0
    if (sc.id === 's2') text = `I heard “${snippet}”. I do not want the story. Can you commit to the 15th, yes or no?`
    else if (sc.id === 's3') text = `Skip the background. What do you need, and by when?`
    else if (sc.id === 's6') text = `A range will do. What will you know, and when?`
    else text = interruption
      ? `Sorry to cut in. Give me the date first. You opened with “${snippet}”.`
      : scripted[0]
  } else if (userTurns === 2) {
    text = hard
      ? 'Fine. What is the one risk I am taking if I say yes?'
      : sc.script.ai2
  } else {
    text = 'Good. I have the ask. I’ll decide from here.'
  }
  const done = userTurns >= 3
  return { text, interruption, hint: sc.script.hint, done, persona: sc.who }
}

export function demoDebrief(score: Pick<ScoreResult, 'structure' | 'fillersPerMin' | 'pace' | 'takeaway'> | null, recoveredFast: boolean) {
  return {
    headline: recoveredFast ? 'You held your ground.' : 'You stayed in the conversation.',
    note: score?.takeaway || 'Lead with the answer, then one reason, then the ask.',
    structure: score?.structure ?? 64,
    fillers: score?.fillersPerMin ?? 3.4,
    recovery: recoveredFast ? 2.1 : 4.4,
  }
}

export function demoRewrite(text: string) {
  const preset = rewrites.find((r) => r.before.trim() === text.trim())
  if (preset) return { after: preset.after, changes: preset.changes, beats: undefined as { k: string; t: string }[] | undefined }
  const hedges = /\b(basically|actually|just|kind of|sort of|i think|i feel like|maybe|slightly|a little bit|if that'?s okay|so|um|uh|er|ah|erm|hmm)\b[,]?\s*/gi
  let s = text
    .replace(hedges, '')
    .replace(/kindly do the needful/gi, 'Could you take care of this')
    .replace(/please find below/gi, '')
    .replace(/further to our discussion,?/gi, '')
    .replace(/revert( back)?/gi, 'get back to you')
    .replace(/at the earliest/gi, 'as soon as you can')
    .replace(/prepone/gi, 'move earlier')
    .replace(/\s+/g, ' ')
    .trim()
  if (!s) s = text.trim()
  s = s.charAt(0).toUpperCase() + s.slice(1)
  if (!/[.!?]$/.test(s)) s += '.'
  return {
    after: s,
    changes: [
      { k: 'Hedges removed', tone: 'iris' as const },
      { k: 'Answer up front', tone: 'coral' as const },
      { k: 'Add a date and an ask', tone: 'sun' as const },
    ],
  }
}

export function demoPrep(input: { day: string; kind: string; who: string; topic: string; agenda?: string }) {
  const topic = input.topic.trim() || 'the decision you need from the room'
  const agendaLine = input.agenda?.trim()
    ? input.agenda.trim().split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 3)
    : []
  return {
    headline: `${input.day} · ${input.kind}`,
    opener: `Open with the decision: “${clipWords(topic, 90)}.”`,
    questions: [
      'What is the one decision you need today?',
      'What slips if they say no?',
      agendaLine[0] ? `Be ready for: ${agendaLine[0].replace(/^[-*]\s*/, '')}` : 'What number will they challenge first?',
    ],
    steps: [
      { minutes: 2, title: 'Warm-up', detail: `Pace at the beat, slowing down on the words that carry “${clipWords(topic, 48)}”.` },
      { minutes: 4, title: 'Answer-first opener', detail: 'Write and say your first 10 seconds until the ask lands early.' },
      { minutes: 5, title: `Rehearse with your ${input.who}`, detail: 'They are time-poor. Expect one interruption. Answer the date first.' },
      { minutes: 2, title: 'Listen', detail: `A short clip in the accent you are most likely to hear from a ${input.who}.` },
      { minutes: 2, title: 'Cheat-card', detail: 'Three phrases and your opening line, to read before you join.' },
    ],
  }
}

function sentenceCase(value: string) {
  const t = value.replace(/\s+/g, ' ').trim()
  if (!t) return t
  return t.charAt(0).toUpperCase() + t.slice(1)
}

export function beatsForEmail(email: string) {
  if (email.trim() === emailSample.trim()) return spokenBeats
  const body = email
    .replace(/^(?:hi|hello|dear)\s+[^,\n]+,?\s*/i, '')
    .replace(/\b(?:regards|thanks|thank you|best wishes|best),?[\s\S]*$/i, '')
  const { after } = demoRewrite(body.trim() || email)
  const parts = after.split(/(?<=[.!?])\s+/).map(sentenceCase).filter((p) => p && !/^(hi|hello|dear)\b/i.test(p))
  const useful = parts.filter((p) => p.split(/\s+/).length > 3 || /\d/.test(p))
  const use = useful.length ? useful : parts
  const headline = use[0] || after
  const rawAsk = use.length > 1 ? use[use.length - 1] : 'Could you reply when you can?'
  const ask = /^(could|can|would|will) you\b/i.test(rawAsk) ? rawAsk.replace(/[.]$/, '?') : rawAsk
  const middle = use.slice(1, use.length > 1 ? -1 : undefined).filter((p) => p !== headline && p !== rawAsk)
  const why = middle.join(' ') || 'That is the update.'
  return [
    { k: 'Headline', t: headline },
    { k: 'Why', t: why },
    { k: 'Ask', t: ask.endsWith('?') || ask.endsWith('.') ? ask : `${ask}.` },
  ]
}

function clipWords(text: string, max: number) {
  const clean = text.replace(/\s+/g, ' ').trim().replace(/\.$/, '')
  if (clean.length <= max) return clean
  const cut = clean.slice(0, max)
  const space = cut.lastIndexOf(' ')
  return `${(space > 16 ? cut.slice(0, space) : cut).trim()}…`
}
