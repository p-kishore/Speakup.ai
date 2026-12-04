export type ScoreGate =
  | { ok: true }
  | { ok: false; title: string; reason: string }

const FUNCTION_WORDS = /\b(the|a|an|to|and|we|i|you|is|are|was|were|of|for|on|at|in|this|that|need|please|with|from|our|your)\b/gi

/** Anchors a prompt cares about: dates, numbers, and decision words. */
export function promptAnchors(prompt: string): string[] {
  const found = prompt.toLowerCase().match(/\b(?:decision|thursday|friday|amber|cutover|deadline|approve|risk|testing|migration|15th|28th|\d+)\b/g) || []
  return [...new Set(found)]
}

/**
 * Fail closed. A silent take, another language, or an answer that misses the brief
 * must not receive a flattering score.
 */
export function scoreGate(text: string, prompt?: string): ScoreGate {
  const clean = (text || '').trim()
  const words = clean.split(/\s+/).filter(Boolean)
  if (words.length < 8) {
    return {
      ok: false,
      title: 'Too short to score',
      reason: 'Say at least one full sentence. Silence, or a few words, is not a strong take.',
    }
  }
  const letters = (clean.match(/[A-Za-z]/g) || []).length
  const other = (clean.match(/[^\s\dA-Za-z'.,?!;-]/g) || []).length
  const functionHits = (clean.match(FUNCTION_WORDS) || []).length
  if (letters < 20 || other > letters * 0.3 || functionHits < 2) {
    return {
      ok: false,
      title: 'This doesn’t look like workplace English',
      reason: 'Speakup scores clarity in English. It will not call another language, or noise, a good take.',
    }
  }
  const anchors = prompt ? promptAnchors(prompt) : []
  if (anchors.length >= 2) {
    const lower = clean.toLowerCase()
    const hit = anchors.some((a) => lower.includes(a))
    if (!hit) {
      return {
        ok: false,
        title: 'This misses the brief',
        reason: `The prompt turns on ${anchors.slice(0, 3).join(', ')}. Say one of those, then try again.`,
      }
    }
  }
  return { ok: true }
}
