export type PlainKind = 'idiom' | 'jargon' | 'acronym'

export interface PlainFlag {
  kind: PlainKind
  said: string
  instead: string
  why: string
}

const LEXICON: { kind: PlainKind; re: RegExp; instead: string; why: string }[] = [
  { kind: 'idiom', re: /\bballpark\b/i, instead: 'a rough figure', why: '“Ballpark” is a picture. Say the kind of number you mean.' },
  { kind: 'idiom', re: /\bcircle back\b/i, instead: 'I’ll reply by Thursday', why: 'Name the day. “Circle back” doesn’t say when.' },
  { kind: 'idiom', re: /\btouch base\b/i, instead: 'a short call', why: 'Say what the meeting is for.' },
  { kind: 'idiom', re: /\blow-hanging fruit\b/i, instead: 'the easy part we can finish this week', why: 'Name the work and the week.' },
  { kind: 'idiom', re: /\bmove the needle\b/i, instead: 'change the result', why: 'Say which result moves.' },
  { kind: 'idiom', re: /\bboil the ocean\b/i, instead: 'trying to do all of it at once', why: 'Say the scope you are cutting.' },
  { kind: 'idiom', re: /\bdeep dive\b/i, instead: 'a closer look', why: '“Deep dive” doesn’t say what you will inspect.' },
  { kind: 'idiom', re: /\btake (?:this|it) offline\b/i, instead: 'talk about it after this meeting', why: 'Say when the conversation continues.' },
  { kind: 'idiom', re: /\bping me\b/i, instead: 'send me a note', why: 'Say the channel. “Ping” is local slang.' },
  { kind: 'idiom', re: /\bbandwidth\b/i, instead: 'time', why: '“Bandwidth” sounds like a network. You mean time.' },
  { kind: 'jargon', re: /\bsynerg(?:y|ies)\b/i, instead: 'how the two pieces help each other', why: 'Say the help. “Synergy” is a slogan.' },
  { kind: 'jargon', re: /\bleverage\b/i, instead: 'use', why: '“Use” is the same verb, and it travels.' },
  { kind: 'jargon', re: /\bdo the needful\b/i, instead: 'could you do this', why: 'Name the task. “Needful” doesn’t say what.' },
  { kind: 'jargon', re: /\bprepone\b/i, instead: 'move earlier', why: '“Move earlier” is understood outside one variety of English.' },
  { kind: 'jargon', re: /\brevert(?: back)?\b/i, instead: 'reply', why: '“Reply” is the job. “Revert” means go back.' },
  { kind: 'jargon', re: /\baction items?\b/i, instead: 'the tasks', why: '“Tasks” needs no translation.' },
]

export function plainFlags(text: string): PlainFlag[] {
  const raw = text || ''
  const flags: PlainFlag[] = []
  for (const rule of LEXICON) {
    const match = raw.match(rule.re)
    if (!match) continue
    flags.push({ kind: rule.kind, said: match[0], instead: rule.instead, why: rule.why })
  }
  for (const sentence of raw.split(/[.?!]/)) {
    const found = sentence.match(/\b[A-Z]{2,}\b/g) || []
    if (found.length < 2) continue
    flags.push({
      kind: 'acronym',
      said: found.join(' '),
      instead: 'say each one in words the first time',
      why: 'Two abbreviations in one sentence are hard to unpack on a call.',
    })
  }
  return flags.slice(0, 6)
}
