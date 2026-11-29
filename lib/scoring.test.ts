import { describe, expect, it } from 'vitest'
import {
  classifyWords,
  findGrammar,
  paceWpm,
  pauseQuality,
  scoreAll,
  scoreDelivery,
  synthesizeTimestamps,
} from './scoring'
import type { WordStamp } from './types'

function words(pairs: [string, number, number][]): WordStamp[] {
  return pairs.map(([word, start, end]) => ({ word, start, end }))
}

describe('pace', () => {
  it('computes words per minute from timestamps', () => {
    const w = words([
      ['We', 0, 0.3],
      ['hit', 0.3, 0.5],
      ['the', 0.5, 0.7],
      ['date', 0.7, 1.0],
    ])
    expect(paceWpm(w)).toBe(240)
  })

  it('uses the provided duration when it is longer than the word span', () => {
    const w = words([
      ['Amber', 0, 0.4],
      ['but', 0.5, 0.8],
      ['recoverable', 0.9, 1.4],
    ])
    expect(paceWpm(w, 60)).toBe(3)
  })

  it('returns 0 for an empty transcript', () => {
    expect(paceWpm([])).toBe(0)
    expect(scoreDelivery([]).pace).toBe(0)
    expect(scoreDelivery([]).fillersPerMin).toBe(0)
  })
})

describe('fillers and hedges', () => {
  it('counts um, uh, basically and actually, and treats “I think maybe” as a hedge', () => {
    const w = words([
      ['So', 0, 0.2],
      ['um', 0.3, 0.5],
      ['Basically', 0.6, 1],
      ['we', 1, 1.2],
      ['are', 1.2, 1.4],
      ['uh', 1.5, 1.7],
      ['I', 2, 2.1],
      ['think', 2.1, 2.3],
      ['maybe', 2.3, 2.6],
      ['amber', 2.8, 3.2],
    ])
    const stats = scoreDelivery(w, 60)
    expect(stats.fillerCount).toBe(3)
    expect(stats.hedgeCount).toBe(3)
    expect(stats.marked.filter((m) => m.kind === 'f').map((m) => m.word.toLowerCase())).toEqual(['um', 'basically', 'uh'])
    expect(stats.fillersPerMin).toBe(3)
  })

  it('does not count “like” inside a normal sentence as a filler', () => {
    const { fillerIdx } = classifyWords(words([
      ['I', 0, 0.2],
      ['like', 0.2, 0.4],
      ['the', 0.4, 0.6],
      ['plan', 0.6, 0.9],
    ]))
    expect(fillerIdx).toEqual([])
  })
})

describe('pauses', () => {
  it('counts gaps of 0.4s or more and ignores tighter joins', () => {
    const w = words([
      ['Cutover', 0, 0.4],
      ['is', 0.45, 0.6],
      ['the', 1.2, 1.4],
      ['28th', 1.45, 1.9],
    ])
    const stats = scoreDelivery(w, 2)
    expect(stats.pauseCount).toBe(1)
  })

  it('scores a run of deliberate pauses higher than none', () => {
    expect(pauseQuality(0, 80)).toBeLessThan(pauseQuality(8, 80))
    expect(pauseQuality(8, 80)).toBeGreaterThan(50)
    expect(pauseQuality(0, 0)).toBe(0)
  })
})

describe('grammar from your own words', () => {
  it('flags discuss about, prepone, and a finished-time present perfect', () => {
    const notes = findGrammar('Let us discuss about the risks. Can we prepone the call? We have completed the mapping last week.')
    expect(notes.map((n) => n.cat)).toEqual(['Prepositions', 'International phrasing', 'Tense'])
    expect(notes[0].instead).toMatch(/discuss the risks/i)
    expect(notes[1].instead.toLowerCase()).toContain('move earlier')
    expect(notes[2].why).toMatch(/simple past/i)
  })
})

describe('overall score', () => {
  it('rates an answer-first update above a hedged opening', () => {
    const strong = scoreAll({
      text: 'Amber but recoverable. Testing is at seventy percent. I need a decision by Thursday.',
      durationSec: 20,
      framework: 'ppf',
    })
    const weak = scoreAll({
      text: 'So um basically I think maybe we might be slightly delayed if that is okay and there were some issues.',
      durationSec: 20,
    })
    expect(strong.structure).toBeGreaterThan(weak.structure)
    expect(strong.conciseness).toBeGreaterThan(weak.conciseness)
    expect(weak.fillerCount).toBeGreaterThan(0)
    expect(strong.takeaway.length).toBeGreaterThan(10)
    expect(strong.reliability.clarity).toBe('medium')
  })

  it('caps absurd pace from a tiny duration and ignores NaN timestamps', () => {
    const burst = words(Array.from({ length: 10 }, (_, i) => [`w${i}`, i * 0.02, i * 0.02 + 0.01] as [string, number, number]))
    expect(paceWpm(burst, 0.2)).toBe(320)
    expect(paceWpm([], 0)).toBe(0)
    expect(paceWpm(words([['Hi', Number.NaN, 1]]), Number.NaN)).toBe(0)
    const scored = scoreAll({ text: 'Hello there', words: [{ word: 'Hello', start: Number.NaN, end: 1 }], durationSec: Number.NaN })
    expect(scored.pace).toBeGreaterThan(0)
    expect(Number.isFinite(scored.fillersPerMin)).toBe(true)
    expect(Number.isFinite(scored.structure)).toBe(true)
  })

  it('turns “have done … last week” into the simple past', () => {
    const notes = findGrammar('We have done the mapping last week.')
    expect(notes[0].instead.toLowerCase()).toContain('did the mapping last week')
  })

  it('builds timestamps when the recogniser has no word times', () => {
    const stamps = synthesizeTimestamps('One two three four.', 4)
    expect(stamps).toHaveLength(4)
    expect(stamps[0].start).toBe(0)
    expect(stamps[3].end).toBeGreaterThan(stamps[0].end)
    expect(stamps[3].end).toBeLessThanOrEqual(4.2)
  })
})
