import { describe, expect, it } from 'vitest'
import { beatsForEmail } from './demo-ai'

describe('beatsForEmail', () => {
  it('follows the pasted email instead of a canned steering script', () => {
    const beats = beatsForEmail('Hi Dana, Please find below the update. Testing is at 40%. Kindly do the needful at the earliest.')
    const text = beats.map((b) => b.t).join(' ')
    expect(text).toMatch(/40%/)
    expect(text).not.toMatch(/Eleanor|28th|Thursday/)
    expect(beats[0].t.startsWith('Hi Dana')).toBe(false)
    expect(beats[1].t).not.toBe(beats[0].t)
    expect(beats[2].t.endsWith('?')).toBe(true)
  })
})
