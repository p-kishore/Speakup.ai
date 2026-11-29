import { describe, expect, it } from 'vitest'
import { safeNextPath } from './safe-path'

describe('safeNextPath', () => {
  it('keeps ordinary in-app paths', () => {
    expect(safeNextPath('/today')).toBe('/today')
    expect(safeNextPath('/learn/senior?mode=email')).toBe('/learn/senior?mode=email')
  })

  it('rejects open redirects', () => {
    expect(safeNextPath('//evil.example')).toBe('/today')
    expect(safeNextPath('/%2F%2Fevil.example')).toBe('/today')
    expect(safeNextPath('/\\evil.example')).toBe('/today')
    expect(safeNextPath('https://evil.example')).toBe('/today')
    expect(safeNextPath(null)).toBe('/today')
  })
})
