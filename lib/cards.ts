export interface StakeholderCard {
  id: string
  archetype: string
  wants: string
  openWith: string
  avoid: string
  custom?: boolean
}

export const CARD_RULE = 'Never name a real person or a client. Describe the role, not the room.'

export const SAMPLE_CARDS: StakeholderCard[] = [
  {
    id: 'cfo',
    archetype: 'A CFO who wants numbers first',
    wants: 'The figure, the date, and what changes if they say no.',
    openWith: 'The number is 70% tested. The decision is the extra environment by Thursday.',
    avoid: 'A story about the team before the figure.',
  },
  {
    id: 'us-po',
    archetype: 'A US product owner who likes direct asks',
    wants: 'The ask in the first sentence, then one reason.',
    openWith: 'I need a yes on the cutover date. Testing is at 70%.',
    avoid: 'Three caveats before the ask.',
  },
  {
    id: 'de-eng',
    archetype: 'A German engineering lead who wants detail',
    wants: 'Status, the reason, and the next step, with the constraint named.',
    openWith: 'Status: testing is at 70%. Reason: the environment is shared. Next step: a dedicated one by Thursday.',
    avoid: 'A cheerful summary with the risk left out.',
  },
  {
    id: 'uk-dir',
    archetype: 'A UK programme director, time-poor',
    wants: 'The decision, then the risk, in under thirty seconds.',
    openWith: 'Amber, recoverable. I need a decision on the test environment by Thursday.',
    avoid: 'An apology, then the background, then the ask.',
  },
]

const KEY = 'speakup.cards'

export function cardIsSafe(text: string): { ok: boolean; reason: string } {
  const value = text || ''
  if (/@|\b\d{6,}\b/.test(value)) return { ok: false, reason: 'Leave out emails, phone numbers, and account numbers.' }
  if (/\b(?:inc|ltd|llc|pvt|gmbh|plc)\b/i.test(value)) return { ok: false, reason: 'Don’t name a company. Describe the role.' }
  if (/\bclient\s+[A-Z][a-z]+/.test(value)) return { ok: false, reason: 'Don’t attach a client’s name. Say “a client sponsor”.' }
  return { ok: true, reason: '' }
}

export function loadCustomCards(): StakeholderCard[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(KEY)
    const parsed = raw ? JSON.parse(raw) as StakeholderCard[] : []
    return Array.isArray(parsed) ? parsed.filter((c) => c && c.archetype && c.wants) : []
  } catch {
    return []
  }
}

export function saveCustomCard(card: StakeholderCard): StakeholderCard[] {
  const next = [card, ...loadCustomCards().filter((c) => c.id !== card.id)].slice(0, 20)
  try { window.localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* private mode */ }
  return next
}
