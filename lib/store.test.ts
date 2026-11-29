import { describe, expect, it } from 'vitest'
import { normalizeState } from './store'

describe('normalizeState', () => {
  it('keeps a named profile and repairs a missing meeting list', () => {
    const next = normalizeState({
      version: 1,
      profile: { name: 'Jo', full: 'Jo Patel', role: 'PM', company: '', practiceTime: 'Morning', goals: ['pace'], grammarEnabled: true, onboarded: true },
      meetings: 'nope',
      sample: false,
    })
    expect(next.profile.name).toBe('Jo')
    expect(next.meetings.length).toBeGreaterThan(0)
    expect(next.sample).toBe(false)
    expect(next.calendar).toHaveLength(35)
    expect(next.series.pace.length).toBeGreaterThan(0)
  })

  it('falls back to the sample workspace when the blob is junk', () => {
    expect(normalizeState(null).sample).toBe(true)
    expect(normalizeState({ version: 2 }).profile.name).toBe('Asha')
    expect(normalizeState('{').sample).toBe(true)
  })
})
