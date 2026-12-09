export interface RecoverySignal {
  id: 'acknowledged' | 'headline' | 'time' | 'restart'
  label: string
  ok: boolean
  note: string
}

export interface RecoveryScore {
  signals: RecoverySignal[]
  held: boolean
}

export const RECOVERY_PHRASES = [
  { when: 'They cut in', line: 'That’s fair. The date is Thursday. The decision I need is the extra environment.' },
  { when: 'You lost the thread', line: 'Let me land the headline, then I’ll take the question.' },
  { when: 'They want yes or no', line: 'Not a yes yet. Two options: cut scope, or move a week.' },
]

const ACK = /\b(fair|i hear|i understand|you(?:'|’)re right|that(?:'|’)s right|agreed|i see|good question|yes)\b/i
const RESTART = /\b(let me start (?:over|again)|from the (?:very )?beginning|hi again|hello again|as i (?:said|was saying) at the start)\b/i
const HEADLINE = /\b(decision|thursday|friday|deadline|date|approve|budget|risk|amber|percent|%|\d+)\b/i

/** Delivery signals for the turn after an interruption. Not a score of how you sound. */
export function scoreRecovery(input: { interruption: string; reply: string; elapsedSec?: number }): RecoveryScore {
  const reply = (input.reply || '').trim()
  const words = reply.split(/\s+/).filter(Boolean).length
  const acknowledged = ACK.test(reply)
  const back = HEADLINE.test(reply) || HEADLINE.test(input.interruption) && words > 0 && /\b(that|it|the date|the ask)\b/i.test(reply)
  const restarted = RESTART.test(reply) || words > 70
  const seconds = Number.isFinite(input.elapsedSec) ? Math.max(0, Math.round((input.elapsedSec || 0) * 10) / 10) : null
  const quick = seconds != null && seconds > 0 && seconds <= 8
  const signals: RecoverySignal[] = [
    { id: 'acknowledged', label: 'Acknowledged the point', ok: acknowledged, note: acknowledged ? 'You named their point before you moved.' : 'Give their point one short beat before you return to yours.' },
    { id: 'headline', label: 'Back to the headline', ok: back && !restarted, note: back && !restarted ? 'The date or the decision is back in the sentence.' : 'Return to the date or the decision. Don’t open a new story.' },
    { id: 'time', label: 'Time to recover', ok: quick, note: seconds == null ? 'No timer on this turn.' : quick ? `${seconds}s. Short enough to keep the floor.` : `${seconds}s. Aim to be back inside eight seconds.` },
    { id: 'restart', label: 'No restart from scratch', ok: !restarted, note: restarted ? 'This sounds like a new opening. Stay in the same turn.' : 'You stayed in the turn. The room doesn’t have to start again.' },
  ]
  return { signals, held: signals.every((s) => s.ok) }
}
