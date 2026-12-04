export type ListenerStyle = 'in' | 'us' | 'uk' | 'de' | 'jp'

export interface AudienceChange {
  why: string
}

export interface AudienceLine {
  style: ListenerStyle
  label: string
  tendency: string
  text: string
  changes: AudienceChange[]
}

export const LISTENERS: { id: ListenerStyle; label: string; tendency: string }[] = [
  { id: 'in', label: 'Indian colleagues', tendency: 'A shared base: headline, one reason, then the ask. Softeners stay only if they don’t hide the decision.' },
  { id: 'us', label: 'US listener', tendency: 'Many US product and sales rooms expect the ask in the first sentence, with little cushion.' },
  { id: 'uk', label: 'UK listener', tendency: 'Many UK rooms still want the point early, wrapped in a little understatement rather than a hard sell.' },
  { id: 'de', label: 'German listener', tendency: 'Many German engineering rooms want the status, the reason, and the next step spelled out.' },
  { id: 'jp', label: 'Japanese listener', tendency: 'Many Japanese rooms prefer the context before the ask, and a request rather than a demand.' },
]

const SOFT = /\b(i think maybe|i think|maybe|perhaps|kindly|just|if that(?:'|’)s okay|a little bit)\b[,]?\s*/gi

function tidy(text: string) {
  const s = text.replace(/\s+/g, ' ').replace(/\s+([,.])/g, '$1').trim()
  if (!s) return ''
  const cased = s.charAt(0).toUpperCase() + s.slice(1)
  return /[.!?]$/.test(cased) ? cased : `${cased}.`
}

function sentences(text: string) {
  return text.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean)
}

export function reshape(source: string, style: ListenerStyle): AudienceLine {
  const meta = LISTENERS.find((l) => l.id === style) || LISTENERS[0]
  const raw = (source || '').trim()
  if (raw.split(/\s+/).filter(Boolean).length < 4) {
    return { style, label: meta.label, tendency: meta.tendency, text: '', changes: [{ why: 'Add a full update first. Four words is not enough to reshape.' }] }
  }
  const changes: AudienceChange[] = []
  let body = raw
  if (style === 'us' || style === 'uk' || style === 'in') {
    const next = body.replace(SOFT, '')
    if (next !== body) changes.push({ why: 'A softener was hiding the decision. The tendency is to lead with the point.' })
    body = next
  }
  const parts = sentences(tidy(body))
  const ask = parts.find((p) => /\b(need|ask|approve|decision|could you|please)\b/i.test(p))
  const rest = parts.filter((p) => p !== ask)

  let text = ''
  if (style === 'us') {
    text = tidy([ask, ...rest].filter(Boolean).join(' '))
    if (ask && parts[0] !== ask) changes.push({ why: 'The ask moved to the front. A direct room often decides on the first sentence.' })
    if (!ask) {
      text = tidy(`${text.replace(/\.$/, '')} The decision I need is a yes or a no.`)
      changes.push({ why: 'There was no ask, so one was named. A US-style close is a decision, not a trail-off.' })
    }
  } else if (style === 'uk') {
    const core = tidy([ask || parts[0], ...rest].filter(Boolean).join(' '))
    text = core.replace(/\b(we cannot|we can't|no,)\b/i, 'I’m not able to')
    if (text !== core) changes.push({ why: 'A flat no became “I’m not able to”. Understatement is a tendency, not a rule.' })
    else changes.push({ why: 'The point stays early, without extra warmth or extra force.' })
  } else if (style === 'de') {
    const status = parts[0] || tidy(body)
    const reason = rest[0] || 'The reason is the risk if this slips.'
    const next = ask || rest[1] || 'The next step is a decision on the date.'
    text = tidy(`Status: ${status} Reason: ${reason} Next step: ${next}`)
    changes.push({ why: 'Status, reason, and next step are labelled. Detail-first rooms can scan that without a second pass.' })
  } else if (style === 'jp') {
    const context = rest.join(' ') || parts[0] || tidy(body)
    const request = ask || 'I would value your view before we decide.'
    text = tidy(`${context} ${request.startsWith('I would') ? request : `I would value your view: ${request}`}`)
    changes.push({ why: 'Context comes before the request. The ask is a view, not a demand.' })
  } else {
    text = tidy([parts[0], ...rest, ask && parts[0] !== ask ? ask : ''].filter(Boolean).join(' '))
    changes.push({ why: 'Headline, then one reason, then the ask. This is the base the other versions move away from.' })
  }
  if (!changes.length) changes.push({ why: 'The line was already close to this tendency. Nothing forced.' })
  return { style, label: meta.label, tendency: meta.tendency, text, changes: changes.slice(0, 3) }
}
