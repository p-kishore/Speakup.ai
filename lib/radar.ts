export type ClaimIssue = 'no-number' | 'no-date' | 'vague-owner' | 'hedge'

export interface WeakClaim {
  sentence: string
  issue: ClaimIssue
  why: string
  question: string
}

const NUMBER = /\b\d+(?:\.\d+)?%?|\b(?:one|two|three|four|five|six|seven|eight|nine|ten|fifteen|twenty|thirty|forty|fifty|hundred|thousand|million)\b/i
const DATE = /\b(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|today|tomorrow|january|february|march|april|may|june|july|august|september|october|november|december|\d{1,2}(?:st|nd|rd|th)?)\b/i
const HEDGE = /\b(?:i think|maybe|perhaps|hopefully|kind of|sort of|a bit)\b/i
const ROLE = /\b(?:finance|legal|sponsor|director|manager|cfo|lead|owner)\b/i

function hasOwner(sentence: string) {
  if (ROLE.test(sentence)) return true
  const rest = sentence.replace(/^\s*\w+/, '')
  return /\b[A-Z][a-z]{2,}\b/.test(rest)
}

function sentences(text: string) {
  return (text || '')
    .split(/[\n.?!]+/)
    .map((s) => s.trim())
    .filter((s) => s.split(/\s+/).length >= 4)
}

export function radar(text: string): WeakClaim[] {
  const out: WeakClaim[] = []
  const seen = new Set<ClaimIssue>()
  function push(issue: ClaimIssue, sentence: string, why: string, question: string) {
    if (seen.has(issue) || out.length >= 4) return
    seen.add(issue)
    out.push({ sentence, issue, why, question })
  }
  const lines = sentences(text)
  if (!lines.length && (text || '').trim()) {
    push('no-number', text.trim(), 'This is too thin to defend.', 'What is the one number, date, and owner in this update?')
    return out
  }
  for (const sentence of lines) {
    if (HEDGE.test(sentence)) push('hedge', sentence, 'A hedge gives them a soft target.', 'What is true even if you drop “I think” and “maybe”?')
    if (!NUMBER.test(sentence)) push('no-number', sentence, 'No figure. Amber, late, and busy all sound the same.', 'What is the number: a percent, a cost, or a count of days?')
    if (!DATE.test(sentence)) push('no-date', sentence, 'No day. A decision without a day can wait forever.', 'By which day do you need the answer?')
    if (!hasOwner(sentence)) push('vague-owner', sentence, 'No one is named. “The team” cannot be asked a question.', 'Who decides, and who does the work if they say yes?')
  }
  return out
}
