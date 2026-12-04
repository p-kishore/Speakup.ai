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
  const s = text.replace(/\s+/g, ' ').trim()
  if (!s) return s
  const cased = s.charAt(0).toUpperCase() + s.slice(1)
  return /[.!?]$/.test(cased) ? cased : `${cased}.`
}

/** One workplace rewrite and a single reason, from the grammar and senior rules. */
export function workplaceRewrite(text: string): { rewrite: string; reason: string } {
  const grammar = findGrammar(text)
  const rewritten = demoRewrite(text)
  if (grammar[0]) return { rewrite: tidyLine(grammar[0].instead), reason: grammar[0].why }
  const hadFiller = /\b(um|uh|er|ah|erm|hmm)\b/i.test(text)
  const change = rewritten.changes[0]?.k
  const reason = hadFiller
    ? 'Fillers out. The point can stand on its own.'
    : change
      ? `${change}. One change is enough for this take.`
      : 'Lead with the decision, then one reason.'
  return { rewrite: tidyLine(rewritten.after), reason }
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
