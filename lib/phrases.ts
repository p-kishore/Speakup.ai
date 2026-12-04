import { workplaceRewrite } from './loops'

export type PhraseMoment = 'status' | 'pushback' | 'ask' | 'close'

export interface PhraseUpgrade {
  moment: PhraseMoment
  said: string
  instead: string
  why: string
}

const RULES: { moment: PhraseMoment; re: RegExp; instead: string; why: string }[] = [
  {
    moment: 'status',
    re: /\b(i think maybe|so,? basically|kind of late|might be slightly)\b/i,
    instead: 'Amber, but recoverable. Testing is at 70%, and cutover is the 28th.',
    why: 'Open a status with the colour and the number. The story can follow.',
  },
  {
    moment: 'pushback',
    re: /\b(no,?\s+we cannot|it is not possible|we can(?:'|no)t do that|that won(?:'|’)t work)\b/i,
    instead: 'I want that date too. Two options: cut scope and hit it, or keep scope and move a week.',
    why: 'A flat no stalls the room. An option keeps the goal and names the trade-off.',
  },
  {
    moment: 'ask',
    re: /\b(if that(?:'|’)s okay|maybe we can|kindly|do the needful|at the earliest|perhaps someone)\b/i,
    instead: 'The decision I need is your approval by Thursday.',
    why: 'A meeting ask names the decision, the owner, and the day.',
  },
  {
    moment: 'close',
    re: /\b(that(?:'|’)s all|anyway,? thanks|i(?:'|’)ll stop there|thank you\.?$)\b/i,
    instead: 'So the ask is the extra environment by Thursday. I’ll confirm once you decide.',
    why: 'Close on the decision, not on thanks. The last sentence is what people remember.',
  },
]

function sentenceAt(text: string, index: number) {
  let start = 0
  for (const mark of ['.', '!', '?']) {
    const at = text.lastIndexOf(mark, Math.max(0, index - 1))
    if (at + 1 > start) start = at + 1
  }
  const rest = text.slice(index)
  const endRel = rest.search(/[.!?]/)
  const end = endRel < 0 ? text.length : index + endRel + 1
  return text.slice(start, end).replace(/\s+/g, ' ').trim()
}

/** Up to three workplace upgrades matched from the user’s own words. */
export function phraseUpgrades(transcript: string): PhraseUpgrade[] {
  const text = (transcript || '').trim()
  if (!text) return []
  const out: PhraseUpgrade[] = []
  for (const rule of RULES) {
    const match = text.match(rule.re)
    if (!match || match.index == null) continue
    const said = sentenceAt(text, match.index)
    if (said.split(/\s+/).filter(Boolean).length < 4) continue
    const better = workplaceRewrite(said)
    const same = better.rewrite.toLowerCase().replace(/[^a-z0-9\s]/g, '') === said.toLowerCase().replace(/[^a-z0-9\s]/g, '')
    out.push({ moment: rule.moment, said, instead: same ? rule.instead : better.rewrite, why: rule.why })
    if (out.length === 3) break
  }
  return out
}
