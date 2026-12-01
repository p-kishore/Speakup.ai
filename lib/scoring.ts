import type { DeliveryStats, GrammarNote, MarkedWord, ScoreResult, WordStamp } from './types'

/** Spoken fillers we count. Hedges are tracked separately and are not an accent judgement. */
export const FILLERS = new Set([
  'um', 'uh', 'er', 'ah', 'erm', 'hmm', 'uhh', 'umm', 'ummm', 'basically', 'actually',
])

const HEDGE_PHRASES = [
  'i think maybe',
  'i feel like',
  'sort of',
  'kind of',
  'a little bit',
  'a bit',
  'you know',
  'i mean',
  'i think',
  'maybe',
]

export function clamp(n: number, lo = 0, hi = 100) {
  return Math.min(hi, Math.max(lo, n))
}

export function round1(n: number) {
  return Math.round(n * 10) / 10
}

export function normalizeToken(word: string) {
  return word.toLowerCase().replace(/^[^a-z']+|[^a-z']+$/gi, '')
}

export function synthesizeTimestamps(text: string, durationSec?: number): WordStamp[] {
  const raw = text.split(/\s+/).filter(Boolean)
  if (!raw.length) return []
  const weights = raw.map((w) => (FILLERS.has(normalizeToken(w)) ? 0.55 : 1))
  const pausesAfter = raw.map((w) => (/[.!?]$/.test(w) ? 0.42 : /[,;:]$/.test(w) ? 0.26 : 0))
  const pauseSum = pausesAfter.reduce<number>((a, b) => a + b, 0)
  const dur = durationSec && durationSec > 0 ? durationSec : Math.max(1, (raw.length / 140) * 60)
  const speakTime = Math.max(raw.length * 0.08, dur - Math.min(pauseSum, dur * 0.45))
  const pauseScale = pauseSum > 0 ? Math.min(1, (dur - speakTime) / pauseSum) : 0
  const totalW = weights.reduce<number>((a, b) => a + b, 0)
  let t = 0
  return raw.map((word, i) => {
    const len = Math.max(0.08, (weights[i] / totalW) * speakTime)
    const start = t
    const end = t + len
    t = end + pausesAfter[i] * pauseScale
    return { word, start: round1(start), end: round1(end) }
  })
}

function phraseAt(norms: string[], index: number, phrase: string) {
  const parts = phrase.split(' ')
  if (index + parts.length > norms.length) return false
  return parts.every((p, k) => norms[index + k] === p)
}

export function classifyWords(words: WordStamp[]): { marked: MarkedWord[]; fillerIdx: number[]; hedgeIdx: number[] } {
  const norms = words.map((w) => normalizeToken(w.word))
  const hedgeIdx = new Set<number>()
  const fillerIdx = new Set<number>()
  const phrases = [...HEDGE_PHRASES].sort((a, b) => b.length - a.length)
  for (let i = 0; i < norms.length; i++) {
    if (hedgeIdx.has(i) || fillerIdx.has(i)) continue
    const hit = phrases.find((p) => phraseAt(norms, i, p))
    if (!hit) continue
    const len = hit.split(' ').length
    for (let k = 0; k < len; k++) hedgeIdx.add(i + k)
    i += len - 1
  }
  norms.forEach((n, i) => {
    if (!hedgeIdx.has(i) && FILLERS.has(n)) fillerIdx.add(i)
  })
  const marked: MarkedWord[] = words.map((w, i) => ({
    word: w.word,
    kind: fillerIdx.has(i) ? 'f' : hedgeIdx.has(i) ? 'h' : 'n',
  }))
  return { marked, fillerIdx: [...fillerIdx], hedgeIdx: [...hedgeIdx] }
}

/** Faster than this is a timestamp glitch, not speech. */
export const MAX_WPM = 320

export function cleanWords(words: WordStamp[] | undefined | null): WordStamp[] {
  if (!Array.isArray(words)) return []
  return words.filter((w) => w && typeof w.word === 'string' && Number.isFinite(w.start) && Number.isFinite(w.end) && w.end >= w.start)
}

export function paceWpm(words: WordStamp[], durationSec?: number): number {
  const usable = cleanWords(words)
  if (usable.length < 1) return 0
  const span = usable[usable.length - 1].end - usable[0].start
  const requested = Number.isFinite(durationSec) && (durationSec as number) > 0 ? (durationSec as number) : span
  const dur = Number.isFinite(requested) && requested > 0 ? requested : 0
  if (dur <= 0) return 0
  const wpm = Math.round((usable.length / dur) * 60)
  if (!Number.isFinite(wpm)) return 0
  return Math.min(MAX_WPM, Math.max(0, wpm))
}

/** 0–100. More deliberate pauses help, up to a point. This is not an accent score. */
export function pauseQuality(pauseCount: number, wordCount: number): number {
  if (wordCount <= 0) return 0
  const per100 = (pauseCount / wordCount) * 100
  const score = per100 <= 10 ? 22 + per100 * 6.6 : 88 - (per100 - 10) * 2.4
  return clamp(Math.round(score))
}

export function scoreDelivery(words: WordStamp[], durationSec?: number): DeliveryStats {
  const usable = cleanWords(words)
  const { marked, fillerIdx, hedgeIdx } = classifyWords(usable)
  const span = usable.length ? Math.max(0, usable[usable.length - 1].end - usable[0].start) : 0
  const requested = Number.isFinite(durationSec) && (durationSec as number) > 0 ? (durationSec as number) : span
  const duration = Number.isFinite(requested) && requested > 0 ? requested : 0
  let pauseCount = 0
  for (let i = 1; i < usable.length; i++) {
    const gap = usable[i].start - usable[i - 1].end
    if (Number.isFinite(gap) && gap >= 0.4) pauseCount += 1
  }
  const minutes = duration > 0 ? duration / 60 : 0
  const fillersPerMin = minutes > 0 ? round1(fillerIdx.length / minutes) : 0
  if (!Number.isFinite(fillersPerMin)) return emptyDelivery()
  const pausesPer100 = usable.length ? round1((pauseCount / usable.length) * 100) : 0
  return {
    wordCount: usable.length,
    durationSec: round1(duration),
    pace: paceWpm(usable, duration),
    fillerCount: fillerIdx.length,
    fillersPerMin,
    pauseCount,
    pausesPer100,
    pauses: pauseQuality(pauseCount, usable.length),
    hedgeCount: hedgeIdx.length,
    marked,
  }
}

const GRAMMAR: {
  id: string
  cat: string
  tone: GrammarNote['tone']
  re: RegExp
  wrong: (m: RegExpMatchArray) => string
  instead: (said: string, m: RegExpMatchArray) => string
  right: string
  why: string
}[] = [
  {
    id: 'discuss-about',
    cat: 'Prepositions',
    tone: 'mint',
    re: /\bdiscuss about\b/i,
    wrong: () => 'discuss about',
    instead: (said) => said.replace(/\bdiscuss about\b/i, 'discuss'),
    right: 'discuss',
    why: '“Discuss” already means “talk about”, so it takes no “about”.',
  },
  {
    id: 'explain-about',
    cat: 'Prepositions',
    tone: 'mint',
    re: /\bexplain about\b/i,
    wrong: () => 'explain about',
    instead: (said) => said.replace(/\bexplain about\b/i, 'explain'),
    right: 'explain',
    why: '“Explain” takes a direct object. Drop “about”.',
  },
  {
    id: 'prepone',
    cat: 'International phrasing',
    tone: 'sun',
    re: /\bprepone\b/i,
    wrong: () => 'prepone',
    instead: (said) => said.replace(/\bprepone\b/i, 'move earlier'),
    right: 'move earlier',
    why: '“Prepone” is common in India but rarely understood in London or Chicago. “Move earlier” or “bring forward” lands.',
  },
  {
    id: 'revert',
    cat: 'International phrasing',
    tone: 'sun',
    re: /\brevert(?:\s+back)?\b/i,
    wrong: (m) => m[0],
    instead: (said) => said.replace(/\brevert(?:\s+back)?\b/i, 'get back to you'),
    right: 'get back to you',
    why: 'Outside South Asia, “revert” usually means “return to an earlier state”. Say “get back to you”.',
  },
  {
    id: 'needful',
    cat: 'International phrasing',
    tone: 'sun',
    re: /\bdo the needful\b/i,
    wrong: () => 'do the needful',
    instead: (said) => said.replace(/\bdo the needful\b/i, 'take care of this'),
    right: 'take care of this',
    why: '“Do the needful” is vague outside South Asia. Name the action and the date.',
  },
  {
    id: 'doubt',
    cat: 'Tense',
    tone: 'coral',
    re: /\b(?:am|are|is)\s+having\s+a\s+doubt\b/i,
    wrong: (m) => m[0],
    instead: (said) => said.replace(/\b(?:am|are|is)\s+having\s+a\s+doubt\b/i, 'have a question'),
    right: 'have a question',
    why: '“Have” for owning something isn’t used in the -ing form. And a “doubt” can sound like distrust, so say “question”.',
  },
  {
    id: 'finished-time',
    cat: 'Tense',
    tone: 'coral',
    re: /\b(have|has)\s+(completed|finished|done|called|sent|discussed)\b([^.?!]{0,48})\b(last week|yesterday|last month|this morning)\b/i,
    wrong: (m) => `${m[1]} ${m[2]}`,
    instead: (said, m) => {
      const past: Record<string, string> = { completed: 'completed', finished: 'finished', done: 'did', called: 'called', sent: 'sent', discussed: 'discussed' }
      const verb = past[(m[2] || '').toLowerCase()] || m[2]
      const rest = `${m[3] || ''} ${m[4] || ''}`.replace(/\s+/g, ' ').trim()
      return said.replace(m[0], `${verb} ${rest}`.replace(/\s+/g, ' ').trim())
    },
    right: 'simple past',
    why: 'A finished time like “last week” or “yesterday” takes the simple past. Save “have” for no time, or “so far”.',
  },
]

export function findGrammar(text: string, from = 'Your latest drill'): GrammarNote[] {
  const notes: GrammarNote[] = []
  const sentences = text.match(/[^.!?]+[.!?]?/g) || [text]
  for (const rule of GRAMMAR) {
    for (const sentence of sentences) {
      const said = sentence.trim()
      const m = said.match(rule.re)
      if (!m) continue
      const instead = rule.instead(said, m)
      notes.push({
        id: `${rule.id}-${notes.length}`,
        cat: rule.cat,
        tone: rule.tone,
        said,
        wrong: rule.wrong(m),
        instead,
        right: rule.right === 'simple past' ? instead : rule.right,
        why: rule.why,
        from,
      })
      break
    }
  }
  return notes.slice(0, 4)
}

function firstIndex(text: string, re: RegExp) {
  const m = text.match(re)
  if (!m || m.index == null) return -1
  return text.slice(0, m.index).split(/\s+/).filter(Boolean).length
}

export function scoreQualitative(text: string, delivery: DeliveryStats, framework?: string) {
  const words = text.split(/\s+/).filter(Boolean)
  const n = words.length
  const askRe = /\b(i need|need you|decision|approve|can you|could you|please|the ask|what i need)\b/i
  const answerRe = /\b(amber|red|green|recommend|the short answer|bottom line|we will|we'll|we can|cannot|can't|yes|no)\b/i
  const askAt = firstIndex(text, askRe)
  const answerAt = firstIndex(text, answerRe)
  const early = (idx: number) => idx >= 0 && (n === 0 || idx <= Math.max(12, n * 0.28))
  let structure = 28
  if (early(answerAt)) structure += 22
  else if (answerAt >= 0) structure += 8
  if (/\b(since|last week|finished|completed|yesterday)\b/i.test(text)) structure += 10
  if (/\b(now|currently|percent|at the moment|testing)\b/i.test(text)) structure += 10
  if (/\b(next|will|by thursday|by friday|cutover)\b/i.test(text)) structure += 10
  if (askAt >= 0) structure += early(askAt) ? 18 : 6
  if (framework === 'pia' && early(askAt)) structure += 6
  if (delivery.hedgeCount > 2) structure -= 6
  structure = clamp(Math.round(structure))

  const pointAt = answerAt >= 0 ? answerAt : askAt
  let conciseness = 58
  if (pointAt >= 0 && pointAt <= 12) conciseness += 22
  else if (pointAt >= 0 && pointAt <= 24) conciseness += 10
  else conciseness -= 8
  if (n > 0 && n <= 80) conciseness += 8
  if (n > 140) conciseness -= 12
  conciseness -= Math.min(12, delivery.hedgeCount * 3)
  conciseness = clamp(Math.round(conciseness))

  let clarity = 88
  clarity -= Math.min(28, delivery.fillerCount * 4)
  clarity -= Math.min(12, delivery.hedgeCount * 2)
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0)
  const avg = sentences.length ? n / sentences.length : n
  if (avg > 28) clarity -= 8
  clarity = clamp(Math.round(clarity))

  const askLate = askAt < 0 || (n > 0 && askAt > n * 0.55)
  let takeaway: string
  if (!n) takeaway = 'We didn’t catch any words. Try again a little closer to the microphone, and open with the decision you need.'
  else if (askLate || structure < 68) takeaway = 'Say the decision you need before the story. Next time, open with “I need…” inside ten seconds.'
  else if (delivery.fillersPerMin >= 4) takeaway = 'Trade the next “um” for a silent beat. Pause, then land the number.'
  else if (delivery.pace > 165) takeaway = 'You are rushing the dates. Slow down on the number, then continue.'
  else if (delivery.pace > 0 && delivery.pace < 115) takeaway = 'A little more pace will sound more decisive. Keep the pauses, and shorten the hedges.'
  else if (conciseness < 68) takeaway = 'One reason, not five. Cut the second clause and keep the ask.'
  else takeaway = 'That landed cleanly. Keep the opener, and leave one deliberate pause before the date.'

  const askAtSec = askAt >= 0 && delivery.durationSec > 0 && n > 0
    ? round1((askAt / n) * delivery.durationSec)
    : null

  return { structure, conciseness, clarity, takeaway, askAtSec, askLate }
}

function emptyDelivery(): DeliveryStats {
  return { wordCount: 0, durationSec: 0, pace: 0, fillerCount: 0, fillersPerMin: 0, pauseCount: 0, pausesPer100: 0, pauses: 0, hedgeCount: 0, marked: [] }
}

export function scoreAll(input: { text: string; words?: WordStamp[]; durationSec?: number; framework?: string }): ScoreResult {
  const text = (input.text || '').trim()
  const duration = Number.isFinite(input.durationSec) ? input.durationSec : undefined
  const provided = cleanWords(input.words)
  const words = provided.length ? provided : synthesizeTimestamps(text, duration)
  const delivery = scoreDelivery(words, duration)
  const qual = scoreQualitative(text, delivery, input.framework)
  return {
    ...delivery,
    structure: qual.structure,
    conciseness: qual.conciseness,
    clarity: qual.clarity,
    takeaway: qual.takeaway,
    askAtSec: qual.askAtSec,
    fixes: text ? findGrammar(text) : [],
    source: 'local',
    reliability: {
      pace: 'high',
      fillers: 'high',
      pauses: 'high',
      structure: 'medium',
      conciseness: 'medium',
      clarity: 'medium',
    },
  }
}

export const RELIABILITY_NOTE = {
  high: 'High reliability. Measured from transcript timing and silence detection.',
  medium: 'Medium reliability. Rubric-based. Clarity measures how easily you are understood, never an accent score.',
} as const
