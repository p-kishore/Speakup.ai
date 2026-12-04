import { demoRewrite } from './demo-ai'
import { findGrammar } from './scoring'
import type { DeliveryStats } from './types'

export const LOOPS_KEY = 'speakup.loops'
const MAX_LOOPS = 20

export interface LoopSnapshot {
  pace: number
  fillers: number
  pauses: number
}

export interface SayLoop {
  id: string
  at: string
  source: 'session' | 'rehearsal'
  prompt: string
  transcript: string
  rewrite: string
  reason: string
  before: LoopSnapshot
  after?: LoopSnapshot
}

export function snapshotOf(stats: Pick<DeliveryStats, 'pace' | 'fillersPerMin' | 'pauseCount'>): LoopSnapshot {
  return { pace: stats.pace, fillers: stats.fillersPerMin, pauses: stats.pauseCount }
}

function tidyLine(text: string) {
  let s = text
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.!?])/g, '$1')
    .trim()
  if (!s) return s
  s = s.replace(/(^|[.!?]\s+)([a-z])/g, (_m, lead: string, letter: string) => lead + letter.toUpperCase())
  return /[.!?]$/.test(s) ? s : `${s}.`
}

function comparable(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ').trim()
}

/** One workplace rewrite and a single reason, from the grammar and senior rules. */
export function workplaceRewrite(text: string): { rewrite: string; reason: string } {
  const source = text.replace(/\([^)]*\)/g, ' ')
  const grammar = findGrammar(source)
  const rewritten = demoRewrite(grammar[0] ? grammar[0].instead : source)
  const rewrite = tidyLine(rewritten.after)
  const changed = comparable(rewrite) !== comparable(source)
  const hadFiller = /\b(um|uh|er|ah|erm|hmm)\b/i.test(source)
  const reason = !changed
    ? 'This already says the point. Nothing else to change.'
    : grammar[0]
      ? grammar[0].why
      : hadFiller
        ? 'Fillers out. The point can stand on its own.'
        : 'One change is enough for this take.'
  return { rewrite, reason }
}

export function rememberLoop(loop: SayLoop, existing: SayLoop[] = loadLoops()): SayLoop[] {
  const next = [loop, ...existing.filter((l) => l.id !== loop.id)].slice(0, MAX_LOOPS)
  if (typeof window !== 'undefined') {
    try { window.localStorage.setItem(LOOPS_KEY, JSON.stringify(next)) } catch { /* private mode */ }
  }
  return next
}

export function loadLoops(): SayLoop[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(LOOPS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as SayLoop[]
    if (!Array.isArray(parsed)) return []
    return parsed.filter((l) => l && typeof l.transcript === 'string' && typeof l.rewrite === 'string').slice(0, MAX_LOOPS)
  } catch {
    return []
  }
}

export const SAMPLE_TAKE = 'So, um, quick update on the migration. Since last week we finished the data mapping. Basically, we are, uh, about seventy percent through testing, and I think maybe we are amber but recoverable. Next, cutover is the twenty eighth of November. The risk is the test environment. Actually, what I need from you is a decision by Thursday.'
