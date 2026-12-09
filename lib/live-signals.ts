const FILLER = /^(um|uh|er|ah|erm|hmm|basically|actually)[,.!?]*$/i

export interface LiveSignals {
  fillers: number
  wpm: number
  pause: boolean
}

/** Delivery signals from a live transcript. Not an accent measure. */
export function liveSignals(text: string, elapsedSec: number, quietForSec = 0): LiveSignals {
  const words = (text || '').trim().split(/\s+/).filter(Boolean)
  const fillers = words.filter((w) => FILLER.test(w)).length
  const elapsed = Number.isFinite(elapsedSec) && elapsedSec > 0.4 ? elapsedSec : 0
  const raw = elapsed ? Math.round((words.length / elapsed) * 60) : 0
  const wpm = Number.isFinite(raw) ? Math.min(320, Math.max(0, raw)) : 0
  return { fillers, wpm, pause: quietForSec >= 1.2 && words.length > 0 }
}
