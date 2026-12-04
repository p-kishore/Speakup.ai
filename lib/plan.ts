import type { Params, Screen } from './types'

export type PatternKind = 'filler' | 'hedge' | 'late-headline' | 'grammar' | 'missed-number'

export interface PracticeEvent {
  at: string
  kind: PatternKind
}

export interface PlanItem {
  title: string
  reason: string
  minutes: number
  to: Screen
  params?: Params
}

function times(n: number) {
  return n === 1 ? '1 time' : `${n} times`
}

const BANK: Record<PatternKind, Omit<PlanItem, 'reason'> & { reason: (n: number) => string }> = {
  filler: {
    title: 'Silence over fillers',
    minutes: 3,
    to: 'session',
    reason: (n) => `Fillers showed up ${times(n)} this week. Tomorrow, trade the next “um” for a pause.`,
  },
  hedge: {
    title: 'Say it senior',
    minutes: 2,
    to: 'senior',
    reason: (n) => `Hedging showed up ${times(n)} this week. Lead with the answer, then one reason.`,
  },
  'late-headline': {
    title: 'Headline in ten seconds',
    minutes: 2,
    to: 'elevator',
    reason: (n) => `The point landed late ${times(n)}. Open with the decision, then the story.`,
  },
  grammar: {
    title: 'One grammar fix',
    minutes: 2,
    to: 'grammar',
    reason: (n) => `${times(n)} this week, a phrase would trip a listener abroad. Practise that one.`,
  },
  'missed-number': {
    title: 'Catch the number',
    minutes: 3,
    to: 'accent',
    reason: (n) => `A date or figure was missed ${times(n)}. Listen once more, then confirm it aloud.`,
  },
}

const ORDER: PatternKind[] = ['late-headline', 'filler', 'hedge', 'missed-number', 'grammar']

function withinDays(at: string, now: Date, days: number) {
  const t = new Date(at).getTime()
  if (!Number.isFinite(t)) return false
  const age = now.getTime() - t
  return age >= 0 && age <= days * 24 * 60 * 60 * 1000
}

/** Map the last 7 days of practice patterns to routes that already exist. */
export function planFor(events: PracticeEvent[], now = new Date()): PlanItem[] {
  const recent = events.filter((e) => withinDays(e.at, now, 7))
  const counts = new Map<PatternKind, number>()
  for (const e of recent) counts.set(e.kind, (counts.get(e.kind) || 0) + 1)
  const items: PlanItem[] = []
  for (const kind of ORDER) {
    const n = counts.get(kind) || 0
    if (!n) continue
    const spec = BANK[kind]
    items.push({ title: spec.title, minutes: spec.minutes, to: spec.to, params: spec.params, reason: spec.reason(n) })
    if (items.length === 4) break
  }
  if (!items.length) {
    items.push({
      title: 'Answer first',
      minutes: 5,
      to: 'session',
      reason: 'No weak spot yet this week. Keep the daily ten minutes, and open with the decision.',
    })
  }
  const total = items.reduce((s, i) => s + i.minutes, 0)
  if (total > 10 && items.length > 1) {
    return items.slice(0, 3)
  }
  return items
}

const PATTERN_KEY = 'speakup.patterns'

export function loadPatterns(): PracticeEvent[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(PATTERN_KEY)
    const parsed = raw ? JSON.parse(raw) as PracticeEvent[] : []
    return Array.isArray(parsed) ? parsed.filter((e) => e && typeof e.at === 'string' && typeof e.kind === 'string') : []
  } catch {
    return []
  }
}

export function pushPatterns(kinds: PatternKind[]) {
  if (!kinds.length || typeof window === 'undefined') return
  const now = new Date().toISOString()
  const next = [...kinds.map((kind) => ({ at: now, kind })), ...loadPatterns()].slice(0, 80)
  try { window.localStorage.setItem(PATTERN_KEY, JSON.stringify(next)) } catch { /* ignore */ }
}

/** Sample-workspace history so Tomorrow’s plan is populated on day one. */
export function samplePlanEvents(now = new Date()): PracticeEvent[] {
  const day = (offset: number) => {
    const d = new Date(now)
    d.setDate(d.getDate() - offset)
    d.setHours(9, 0, 0, 0)
    return d.toISOString()
  }
  return [
    { at: day(1), kind: 'filler' },
    { at: day(1), kind: 'late-headline' },
    { at: day(2), kind: 'hedge' },
    { at: day(3), kind: 'filler' },
    { at: day(3), kind: 'grammar' },
    { at: day(4), kind: 'missed-number' },
    { at: day(5), kind: 'late-headline' },
    { at: day(6), kind: 'grammar' },
    { at: day(10), kind: 'filler' },
  ]
}
