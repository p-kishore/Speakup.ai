import type { AppState, NewSession, Series } from './types'

export function todayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function yesterdayKey(today = todayKey()) {
  const [y, m, day] = today.split('-').map(Number)
  const dt = new Date(y, m - 1, day)
  dt.setDate(dt.getDate() - 1)
  return todayKey(dt)
}

export function weekKey(d = new Date()) {
  const onejan = new Date(d.getFullYear(), 0, 1)
  const week = Math.ceil(((d.getTime() - onejan.getTime()) / 86400000 + onejan.getDay() + 1) / 7)
  return `${d.getFullYear()}-W${week}`
}

export function weekKeyFromDateKey(today: string) {
  const [y, m, d] = today.split('-').map(Number)
  return weekKey(new Date(y, (m || 1) - 1, d || 1))
}

export function emptySeries(): Series {
  return { weeks: [], pace: [], fillers: [], pauses: [], structure: [], concise: [], clarity: [] }
}

export function greeting(d = new Date()) {
  const h = d.getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

export function formatLongDate(d = new Date()) {
  return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
}

export function weekdayNarrows(end = new Date()) {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(end)
    d.setDate(end.getDate() - (6 - i))
    return d.toLocaleDateString('en-GB', { weekday: 'narrow' })
  })
}

function pushCap(arr: number[], value: number, cap = 8) {
  const next = [...arr, value]
  return next.slice(-cap)
}

export function applyCompletion(state: AppState, session: NewSession, today = todayKey()): AppState {
  const last = state.liveSessions[0]
  if (session.transcript && last?.transcript === session.transcript && last.kind === session.kind && Date.now() - new Date(last.at).getTime() < 8000) return state
  if (session.id && state.liveSessions.some((s) => s.id === session.id)) return state
  const week = weekKeyFromDateKey(today)
  const rolled = state.weekKey === week
  const base: AppState = rolled
    ? state
    : { ...state, weekKey: week, minutesWeek: 0, sessionsWeek: 0 }
  const already = base.lastCompleted === today
  const streak = already ? base.streak : base.lastCompleted === yesterdayKey(today) ? base.streak + 1 : session.minutes > 0 ? 1 : base.streak
  const calendar = base.calendar.length === 35 ? [...base.calendar] : Array(35).fill(0)
  if (!already) {
    calendar.shift()
    calendar.push(1)
  } else if (calendar.length) {
    calendar[calendar.length - 1] = 1
  }
  const live = {
    id: session.id || `s-${Date.now()}`,
    at: new Date().toISOString(),
    kind: session.kind,
    minutes: session.minutes,
    prompt: session.prompt,
    transcript: session.transcript,
    framework: session.framework,
    score: session.score,
  }
  const fixes = [...(session.fixes || session.score?.fixes || []), ...base.userFixes]
    .filter((f, i, arr) => arr.findIndex((x) => x.said === f.said) === i)
    .slice(0, 12)
  let series = base.series
  if (!base.sample && session.score) {
    const label = `W${Math.min(8, series.weeks.length + 1)}`
    series = {
      weeks: [...series.weeks, label].slice(-8),
      pace: pushCap(series.pace, session.score.pace),
      fillers: pushCap(series.fillers, session.score.fillersPerMin),
      pauses: pushCap(series.pauses, session.score.pauses),
      structure: pushCap(series.structure, session.score.structure),
      concise: pushCap(series.concise, session.score.conciseness),
      clarity: pushCap(series.clarity, session.score.clarity),
    }
  }
  const mastery = { ...base.frameworkMastery }
  if (session.framework && session.score) {
    mastery[session.framework] = Math.min(100, (mastery[session.framework] ?? 20) + 4)
  }
  return {
    ...base,
    streak,
    longest: Math.max(base.longest, streak),
    lastCompleted: today,
    minutesTotal: Math.round((base.minutesTotal + session.minutes) * 10) / 10,
    minutesWeek: Math.round((base.minutesWeek + session.minutes) * 10) / 10,
    sessionsTotal: base.sessionsTotal + 1,
    sessionsWeek: base.sessionsWeek + (already ? 0 : 1),
    calendar,
    series,
    liveSessions: [live, ...base.liveSessions].slice(0, 40),
    userFixes: fixes,
    frameworkMastery: mastery,
  }
}

export function doneToday(state: AppState, today = todayKey()) {
  return state.lastCompleted === today
}
