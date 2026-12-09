import { describe, expect, it } from 'vitest'
import { reshape } from './audiences'
import { cardIsSafe } from './cards'
import { plainFlags } from './plain'
import { radar } from './radar'
import { checkReadback, clipById } from './readback'
import { scoreRecovery } from './recovery'

describe('checkReadback', () => {
  it('accepts a confirmation that has the number, the date, and the owner', () => {
    const key = clipById('action')
    const result = checkReadback('Just to confirm, Marcus gets the plan tomorrow, and finance is copied.', key)
    expect(result.missing).toEqual([])
    expect(result.confirmed).toBe(true)
  })

  it('names the missing fact and the repair line', () => {
    const key = clipById('number')
    const result = checkReadback('Just to confirm, the invoice is large.', key)
    expect(result.missing.length).toBeGreaterThan(0)
    expect(result.repair).toMatch(/Just to confirm/i)
    expect(result.confirmed).toBe(false)
  })
})

describe('reshape', () => {
  const update = 'I think maybe testing is a bit late. I need a decision by Thursday.'

  it('puts the ask first for a US listener and explains the move', () => {
    const line = reshape(update, 'us')
    expect(line.text.toLowerCase().startsWith('i need') || line.text.toLowerCase().includes('decision')).toBe(true)
    expect(line.text.toLowerCase()).not.toMatch(/i think maybe/)
    expect(line.changes[0].why.length).toBeGreaterThan(10)
    expect(line.tendency).toMatch(/tendency|expect|many/i)
  })

  it('labels status, reason, and next step for a German listener', () => {
    const line = reshape(update, 'de')
    expect(line.text).toMatch(/Status:/)
    expect(line.text).toMatch(/Next step:/)
  })

  it('refuses a fragment', () => {
    expect(reshape('um hello', 'uk').text).toBe('')
  })
})

describe('scoreRecovery', () => {
  it('marks a short return to the headline as held', () => {
    const score = scoreRecovery({
      interruption: 'Can you commit to the 15th, yes or no?',
      reply: 'That’s fair. The decision is Thursday, not the 15th.',
      elapsedSec: 4,
    })
    expect(score.held).toBe(true)
    expect(score.signals.find((s) => s.id === 'restart')?.ok).toBe(true)
  })

  it('flags a restart from scratch', () => {
    const score = scoreRecovery({
      interruption: 'Give me the date.',
      reply: 'Let me start over. Hi again, so the background is that last quarter we began a very long programme and I should explain every workstream before the date.',
      elapsedSec: 20,
    })
    expect(score.signals.find((s) => s.id === 'restart')?.ok).toBe(false)
    expect(score.held).toBe(false)
  })
})

describe('plainFlags', () => {
  it('flags an idiom, jargon, and a stack of abbreviations', () => {
    const flags = plainFlags('Let us circle back and leverage the SLA ETA before we do the needful.')
    expect(flags.map((f) => f.kind)).toEqual(expect.arrayContaining(['idiom', 'jargon']))
    const stack = plainFlags('The ETA for the SLA is Friday.')
    expect(stack.some((f) => f.kind === 'acronym')).toBe(true)
  })
})

describe('radar', () => {
  it('asks for a number, a date, and an owner when the update has none', () => {
    const claims = radar('Migration is amber and I need a decision on the test environment')
    expect(claims.map((c) => c.issue)).toEqual(expect.arrayContaining(['no-number', 'no-date', 'vague-owner']))
    expect(claims.every((c) => c.question.endsWith('?'))).toBe(true)
  })

  it('stays quiet when the update is already specific', () => {
    const claims = radar('Testing is at 70%, and Marcus decides by Thursday.')
    expect(claims.find((c) => c.issue === 'no-number')).toBeUndefined()
    expect(claims.find((c) => c.issue === 'no-date')).toBeUndefined()
  })
})

describe('cardIsSafe', () => {
  it('blocks an email and a company suffix', () => {
    expect(cardIsSafe('Email priya@client.com before the call').ok).toBe(false)
    expect(cardIsSafe('The sponsor at Acme Ltd wants numbers').ok).toBe(false)
    expect(cardIsSafe('A CFO who wants the figure first').ok).toBe(true)
  })
})
