export interface ClipFact {
  kind: 'number' | 'date' | 'owner'
  label: string
  accept: string[]
}

export interface ClipKey {
  id: string
  clip: string
  facts: ClipFact[]
}

export interface ReadbackHit {
  label: string
  kind: ClipFact['kind']
  found: boolean
}

export interface ReadbackResult {
  hits: ReadbackHit[]
  missing: string[]
  confirmed: boolean
  repair: string
}

export const CLIP_KEYS: ClipKey[] = [
  {
    id: 'session-glasgow',
    clip: 'Right, so we have fifteen days left and fifty thousand in budget. I need the sign-off by Friday.',
    facts: [
      { kind: 'number', label: '15 days', accept: ['15', 'fifteen'] },
      { kind: 'number', label: '50 thousand', accept: ['50', 'fifty'] },
      { kind: 'date', label: 'Friday', accept: ['friday'] },
    ],
  },
  {
    id: 'dictation',
    clip: 'Could we move the review to Wednesday at half past two?',
    facts: [
      { kind: 'date', label: 'Wednesday', accept: ['wednesday'] },
      { kind: 'date', label: '2:30', accept: ['half past two', '2:30', '14:30', 'two thirty'] },
    ],
  },
  {
    id: 'keypoint',
    clip: 'The vendor is two weeks behind, so unless we reduce scope, the launch will slip to December.',
    facts: [
      { kind: 'owner', label: 'the vendor', accept: ['vendor'] },
      { kind: 'number', label: 'two weeks', accept: ['two weeks', '2 weeks'] },
      { kind: 'date', label: 'December', accept: ['december'] },
    ],
  },
  {
    id: 'action',
    clip: 'Asha, please send the revised plan to Marcus before the call tomorrow, and copy finance.',
    facts: [
      { kind: 'owner', label: 'Marcus', accept: ['marcus'] },
      { kind: 'owner', label: 'finance', accept: ['finance'] },
      { kind: 'date', label: 'tomorrow', accept: ['tomorrow'] },
    ],
  },
  {
    id: 'number',
    clip: 'The invoice is for thirteen thousand, and payment is due on the thirtieth.',
    facts: [
      { kind: 'number', label: '13,000', accept: ['13', 'thirteen', '13000', '13,000'] },
      { kind: 'date', label: 'the 30th', accept: ['30', 'thirtieth', '30th'] },
    ],
  },
]

function norm(text: string) {
  return (text || '')
    .toLowerCase()
    .replace(/£/g, '')
    .replace(/,/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export function checkReadback(said: string, key: ClipKey): ReadbackResult {
  const text = norm(said)
  const hits = key.facts.map((fact) => ({
    label: fact.label,
    kind: fact.kind,
    found: fact.accept.some((a) => text.includes(norm(a))),
  }))
  const missing = hits.filter((h) => !h.found).map((h) => h.label)
  const confirmed = /^\s*(just to confirm|so that(?:'|’)s|to confirm|confirming)\b/i.test(said.trim())
  const repair = missing.length
    ? `Just to confirm: ${key.facts.map((f) => f.label).join(', ')}. Say the one you missed (${missing[0]}) in that sentence.`
    : confirmed
      ? 'That confirmation has the facts. You can leave it there.'
      : 'The facts are in. Start with “Just to confirm,” so the room hears a check, not a new update.'
  return { hits, missing, confirmed: confirmed && missing.length === 0, repair }
}

export function clipById(id: string) {
  return CLIP_KEYS.find((c) => c.id === id) || CLIP_KEYS[0]
}
