import { accents, calendar, frameworks, meetings as seedMeetings, metrics, user, weeks } from '@/data/data'
import { applyCompletion, todayKey, weekKey, yesterdayKey } from './progress'
import type { AppState, ListenStat, Meeting, NewSession } from './types'

export const STORAGE_KEY = 'speakup.v1'

const CITY: Record<string, string> = {
  UK: 'London', US: 'Chicago', DE: 'Berlin', SG: 'Singapore', AU: 'Sydney', AE: 'Dubai', FR: 'Paris', IN: 'Hyderabad', JP: 'Tokyo', SCO: 'Glasgow', IE: 'Dublin',
}

export function cityFor(country: string) {
  return CITY[country] || ''
}

export function seedState(): AppState {
  const listening: Record<string, ListenStat> = {}
  for (const a of accents) {
    const attempts = 10
    listening[a.id] = { acc: a.acc, attempts, correct: Math.round((a.acc / 100) * attempts) }
  }
  const mastery: Record<string, number> = {}
  for (const f of frameworks) mastery[f.id] = f.mastery
  const meetings: Meeting[] = seedMeetings.map((m) => ({
    id: m.id,
    name: m.name,
    who: m.who,
    title: m.title,
    country: m.country,
    city: m.city,
    purpose: m.id === 'm1' ? 'Decide the cutover date' : m.id === 'm2' ? 'Status and the 15th deadline' : 'Daily delivery risks',
    cadence: m.cadence,
  }))
  return {
    version: 1,
    sample: true,
    profile: {
      name: user.name,
      full: user.full,
      role: user.role,
      company: user.company,
      practiceTime: 'Morning',
      goals: ['structure', 'fillers', 'accent'],
      grammarEnabled: true,
      onboarded: true,
    },
    meetings,
    streak: 12,
    longest: 12,
    lastCompleted: yesterdayKey(),
    minutesTotal: 412,
    minutesWeek: 62,
    sessionsTotal: 41,
    sessionsWeek: 6,
    weekKey: weekKey(),
    calendar: [...calendar],
    series: {
      weeks: [...weeks],
      pace: metrics.find((m) => m.id === 'pace')!.data,
      fillers: metrics.find((m) => m.id === 'fillers')!.data,
      pauses: metrics.find((m) => m.id === 'pauses')!.data,
      structure: metrics.find((m) => m.id === 'structure')!.data,
      concise: metrics.find((m) => m.id === 'concise')!.data,
      clarity: metrics.find((m) => m.id === 'clarity')!.data,
    },
    listening,
    liveSessions: [],
    userFixes: [],
    frameworkMastery: mastery,
  }
}

export function freshState(partial: Partial<AppState> & { profile: AppState['profile']; meetings: Meeting[] }): AppState {
  const blank = seedState()
  const mastery: Record<string, number> = {}
  for (const f of frameworks) mastery[f.id] = 12
  return {
    ...blank,
    ...partial,
    sample: false,
    streak: 0,
    longest: 0,
    lastCompleted: null,
    minutesTotal: 0,
    minutesWeek: 0,
    sessionsTotal: 0,
    sessionsWeek: 0,
    weekKey: weekKey(),
    calendar: Array(35).fill(0),
    series: { weeks: [], pace: [], fillers: [], pauses: [], structure: [], concise: [], clarity: [] },
    listening: Object.fromEntries(accents.map((a) => [a.id, { acc: 0, attempts: 0, correct: 0 }])),
    liveSessions: [],
    userFixes: [],
    frameworkMastery: mastery,
    profile: partial.profile,
    meetings: partial.meetings,
  }
}

function num(value: unknown, fallback: number) {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

function isMeeting(value: unknown): value is Meeting {
  if (!value || typeof value !== 'object') return false
  const m = value as Meeting
  return typeof m.id === 'string' && typeof m.name === 'string'
}

/** Repair a saved workspace so a partial or old blob cannot crash the app. */
export function normalizeState(input: unknown): AppState {
  const seed = seedState()
  if (!input || typeof input !== 'object') return seed
  const raw = input as Partial<AppState>
  if (raw.version !== 1 || !raw.profile || typeof raw.profile !== 'object') return seed
  const profile = {
    ...seed.profile,
    ...raw.profile,
    name: typeof raw.profile.name === 'string' && raw.profile.name.trim() ? raw.profile.name : seed.profile.name,
    goals: Array.isArray(raw.profile.goals) ? raw.profile.goals.filter((g): g is string => typeof g === 'string') : seed.profile.goals,
    grammarEnabled: raw.profile.grammarEnabled !== false,
  }
  const meetings = Array.isArray(raw.meetings) ? raw.meetings.filter(isMeeting) : []
  const series = raw.series && Array.isArray(raw.series.pace) && raw.series.pace.every((n) => typeof n === 'number' && Number.isFinite(n))
    ? raw.series
    : seed.series
  const calendar = Array.isArray(raw.calendar) && raw.calendar.length === 35 && raw.calendar.every((n) => n === 0 || n === 1)
    ? raw.calendar
    : seed.calendar
  return {
    ...seed,
    ...raw,
    version: 1,
    sample: raw.sample === true,
    profile,
    meetings: meetings.length ? meetings : seed.meetings,
    streak: Math.max(0, Math.round(num(raw.streak, seed.streak))),
    longest: Math.max(0, Math.round(num(raw.longest, seed.longest))),
    lastCompleted: typeof raw.lastCompleted === 'string' || raw.lastCompleted === null ? raw.lastCompleted : seed.lastCompleted,
    minutesTotal: num(raw.minutesTotal, seed.minutesTotal),
    minutesWeek: num(raw.minutesWeek, seed.minutesWeek),
    sessionsTotal: Math.max(0, Math.round(num(raw.sessionsTotal, seed.sessionsTotal))),
    sessionsWeek: Math.max(0, Math.round(num(raw.sessionsWeek, seed.sessionsWeek))),
    weekKey: typeof raw.weekKey === 'string' && raw.weekKey ? raw.weekKey : seed.weekKey,
    calendar,
    series,
    listening: raw.listening && typeof raw.listening === 'object' ? raw.listening : seed.listening,
    liveSessions: Array.isArray(raw.liveSessions) ? raw.liveSessions : [],
    userFixes: Array.isArray(raw.userFixes) ? raw.userFixes : [],
    frameworkMastery: raw.frameworkMastery && typeof raw.frameworkMastery === 'object' ? raw.frameworkMastery : seed.frameworkMastery,
  }
}

export function loadState(): AppState {
  if (typeof window === 'undefined') return seedState()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      const seed = seedState()
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed))
      return seed
    }
    const next = normalizeState(JSON.parse(raw))
    return next
  } catch {
    const seed = seedState()
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed)) } catch { /* storage full or blocked */ }
    return seed
  }
}

export function saveState(state: AppState) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export function completeInState(state: AppState, session: NewSession, today = todayKey()) {
  return applyCompletion(state, session, today)
}
