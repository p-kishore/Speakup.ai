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

export function loadState(): AppState {
  if (typeof window === 'undefined') return seedState()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      const seed = seedState()
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed))
      return seed
    }
    const parsed = JSON.parse(raw) as AppState
    if (!parsed || parsed.version !== 1 || !parsed.profile) return seedState()
    return parsed
  } catch {
    return seedState()
  }
}

export function saveState(state: AppState) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export function completeInState(state: AppState, session: NewSession, today = todayKey()) {
  return applyCompletion(state, session, today)
}
