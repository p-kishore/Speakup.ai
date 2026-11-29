import { describe, expect, it } from 'vitest'
import { applyCompletion, doneToday, emptySeries, todayKey, weekKeyFromDateKey, yesterdayKey } from './progress'
import type { AppState } from './types'

function base(over: Partial<AppState> = {}): AppState {
  return {
    version: 1,
    sample: false,
    profile: { name: 'Asha', full: 'Asha Menon', role: 'Consultant', company: '', practiceTime: 'Morning', goals: [], grammarEnabled: true, onboarded: true },
    meetings: [],
    streak: 4,
    longest: 4,
    lastCompleted: '2026-11-27',
    minutesTotal: 40,
    minutesWeek: 20,
    sessionsTotal: 4,
    sessionsWeek: 2,
    weekKey: weekKeyFromDateKey('2026-11-28'),
    calendar: Array(35).fill(0),
    series: emptySeries(),
    listening: {},
    liveSessions: [],
    userFixes: [],
    frameworkMastery: { bluf: 20 },
    ...over,
  }
}

describe('streak', () => {
  it('increments when yesterday was completed', () => {
    const today = '2026-11-28'
    const next = applyCompletion(base({ lastCompleted: yesterdayKey(today) }), { kind: 'daily', minutes: 10 }, today)
    expect(next.streak).toBe(5)
    expect(next.longest).toBe(5)
    expect(doneToday(next, today)).toBe(true)
  })

  it('does not double-count a second session on the same day', () => {
    const today = '2026-11-28'
    const once = applyCompletion(base({ lastCompleted: yesterdayKey(today), streak: 4 }), { kind: 'daily', minutes: 10 }, today)
    const twice = applyCompletion(once, { kind: 'daily', minutes: 10 }, today)
    expect(twice.streak).toBe(once.streak)
    expect(twice.sessionsWeek).toBe(once.sessionsWeek)
    expect(twice.minutesWeek).toBe(40)
    expect(twice.liveSessions).toHaveLength(2)
  })

  it('resets to 1 after a missed day', () => {
    const next = applyCompletion(base({ lastCompleted: '2026-11-20', streak: 9, longest: 9 }), { kind: 'daily', minutes: 10 }, '2026-11-28')
    expect(next.streak).toBe(1)
    expect(next.longest).toBe(9)
  })

  it('rolls the week counters when the week key changes', () => {
    const next = applyCompletion(base({ weekKey: '2020-W1', minutesWeek: 80, sessionsWeek: 6 }), { kind: 'daily', minutes: 10 }, todayKey(new Date(2026, 10, 28)))
    expect(next.minutesWeek).toBe(10)
    expect(next.sessionsWeek).toBe(1)
  })

  it('appends skill points only outside the sample workspace', () => {
    const sample = applyCompletion(base({ sample: true }), {
      kind: 'daily', minutes: 10, framework: 'bluf',
      score: { pace: 140, fillersPerMin: 3, pauses: 70, structure: 60, conciseness: 70, clarity: 80 } as AppState['liveSessions'][number]['score'],
    }, '2026-11-28')
    expect(sample.series.pace).toHaveLength(0)
    const live = applyCompletion(base({ sample: false }), {
      kind: 'daily', minutes: 10, framework: 'bluf',
      score: { pace: 140, fillersPerMin: 3, pauses: 70, structure: 60, conciseness: 70, clarity: 80 } as AppState['liveSessions'][number]['score'],
    }, '2026-11-28')
    expect(live.series.pace).toEqual([140])
    expect(live.frameworkMastery.bluf).toBe(24)
  })
})
