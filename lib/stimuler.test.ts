import { describe, expect, it } from 'vitest'
import { scoreGate } from './honesty'
import { liveSignals } from './live-signals'
import { planFor, samplePlanEvents } from './plan'
import { phraseUpgrades } from './phrases'
import { demoStakeholderReply } from './demo-ai'
import { workplaceRewrite } from './loops'
import { SAMPLE_TAKE } from './loops'

const NOW = new Date('2026-12-04T12:00:00')

describe('scoreGate', () => {
  it('refuses silence and very short takes', () => {
    expect(scoreGate('').ok).toBe(false)
    expect(scoreGate('um hello').ok).toBe(false)
    const blank = scoreGate('   ')
    expect(blank.ok).toBe(false)
    if (!blank.ok) expect(blank.title).toMatch(/short/i)
  })

  it('refuses text that is not workplace English', () => {
    const gate = scoreGate('Bonjour je voudrais parler français seulement merci beaucoup aujourd’hui vraiment')
    expect(gate.ok).toBe(false)
    if (!gate.ok) expect(gate.title).toMatch(/English/i)
  })

  it('refuses an answer that misses the brief', () => {
    const gate = scoreGate('We are having a lovely week and the team is happy with the office plants today.', 'Give the amber status, the 28th cutover, and the Thursday decision.')
    expect(gate.ok).toBe(false)
    if (!gate.ok) expect(gate.title).toMatch(/brief/i)
  })

  it('accepts the sample status update', () => {
    expect(scoreGate(SAMPLE_TAKE, 'Migration is amber, cutover is the 28th, decision by Thursday.').ok).toBe(true)
  })
})

describe('liveSignals', () => {
  it('counts fillers and pace without dividing by zero', () => {
    expect(liveSignals('', 0).wpm).toBe(0)
    expect(liveSignals('um uh we are amber', 6, 0).fillers).toBe(2)
    expect(liveSignals('um uh we are amber', 6, 2).pause).toBe(true)
    expect(liveSignals('one two three four', 0.1).wpm).toBeLessThanOrEqual(320)
  })
})

describe('planFor', () => {
  it('maps recent patterns to existing routes and ignores anything older than 7 days', () => {
    const plan = planFor(samplePlanEvents(NOW), NOW)
    expect(plan.map((p) => p.to)).toEqual(expect.arrayContaining(['session', 'senior', 'elevator']))
    expect(plan.every((p) => p.reason.length > 10)).toBe(true)
    expect(plan.reduce((s, p) => s + p.minutes, 0)).toBeLessThanOrEqual(12)
    const onlyOld = planFor([{ at: new Date('2026-01-01').toISOString(), kind: 'filler' }], NOW)
    expect(onlyOld).toHaveLength(1)
    expect(onlyOld[0].to).toBe('session')
  })

  it('counts only the last seven days', () => {
    const plan = planFor([
      { at: new Date('2026-12-03T09:00:00').toISOString(), kind: 'missed-number' },
      { at: new Date('2026-11-01T09:00:00').toISOString(), kind: 'missed-number' },
    ], NOW)
    expect(plan[0].to).toBe('accent')
    expect(plan[0].reason).toMatch(/1 time/)
  })
})

describe('phrase upgrades and rewrite', () => {
  it('offers a status and an ask upgrade from the user’s words', () => {
    const ups = phraseUpgrades('So basically I think maybe we are late, if that’s okay.')
    expect(ups.map((u) => u.moment)).toEqual(expect.arrayContaining(['status', 'ask']))
    expect(ups.length).toBeLessThanOrEqual(3)
    expect(ups.every((u) => u.said.split(/\s+/).length > 3)).toBe(true)
    expect(ups.every((u) => !/^(um|uh)\b/i.test(u.said))).toBe(true)
  })

  it('cleans the sample status update without leftover fillers or a false hedge claim', () => {
    const out = workplaceRewrite(SAMPLE_TAKE)
    expect(out.rewrite).not.toMatch(/\b(um|uh)\b/i)
    expect(out.rewrite).not.toMatch(/\.\s+[a-z]/)
    expect(out.reason).not.toMatch(/hedges removed/i)
  })

  it('keeps the rehearsal open until the third answer', () => {
    const once = demoStakeholderReply({ scenarioId: 's1', history: [{ who: 'user', text: 'Amber, recoverable.' }], userText: 'Amber, recoverable.', hostility: 1, interruptions: 1 })
    const twice = demoStakeholderReply({ scenarioId: 's1', history: [{ who: 'user', text: 'a' }, { who: 'user', text: 'b' }], userText: 'b', hostility: 1, interruptions: 1 })
    const thrice = demoStakeholderReply({ scenarioId: 's1', history: [{ who: 'user', text: 'a' }, { who: 'user', text: 'b' }, { who: 'user', text: 'c' }], userText: 'c', hostility: 1, interruptions: 1 })
    expect(once.done).toBe(false)
    expect(twice.done).toBe(false)
    expect(thrice.done).toBe(true)
    expect(thrice.text).toMatch(/I have the ask/i)
  })

  it('rewrites a grammar slip with one reason', () => {
    const out = workplaceRewrite('Let us discuss about the risks first.')
    expect(out.rewrite.toLowerCase()).toContain('discuss the risks')
    expect(out.reason.length).toBeGreaterThan(8)
  })

  it('does not hand the clearer line back with a filler in front', () => {
    const out = workplaceRewrite('Um, I think maybe we are amber but recoverable by Thursday.')
    expect(out.rewrite.toLowerCase().startsWith('um')).toBe(false)
    expect(out.rewrite.toLowerCase()).not.toMatch(/\bi think maybe\b/)
    expect(out.reason).toMatch(/filler/i)
  })

  it('does not claim a hedge was removed when the line did not change', () => {
    const line = 'Cutover is the 28th, with a rollback window on the 29th.'
    const out = workplaceRewrite(`(pause) ${line}`)
    expect(out.rewrite).not.toMatch(/pause/i)
    expect(out.reason).toMatch(/already says the point/i)
  })
})
