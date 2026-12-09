import { describe, expect, it } from 'vitest'
import { prefersOnDeviceRecognition, recognitionNotice } from './recognition'

describe('recognitionNotice', () => {
  it('does not claim recognition audio stays in the browser', () => {
    const cloud = recognitionNotice(false)
    expect(cloud).toMatch(/may send audio to a server/i)
    expect(cloud).toMatch(/recording and replay stay/i)
    expect(cloud).toMatch(/type/i)
    expect(cloud.toLowerCase()).not.toMatch(/audio stays/)
  })

  it('says so when recognition is on the device', () => {
    const local = recognitionNotice(true)
    expect(local).toMatch(/on this device/i)
    expect(local).toMatch(/type/i)
  })
})

describe('prefersOnDeviceRecognition', () => {
  it('is false when the browser cannot report availability', async () => {
    expect(await prefersOnDeviceRecognition(undefined)).toBe(false)
    expect(await prefersOnDeviceRecognition({})).toBe(false)
  })

  it('is true only when an on-device pack is already available', async () => {
    expect(await prefersOnDeviceRecognition({ available: async () => 'available' })).toBe(true)
    expect(await prefersOnDeviceRecognition({ available: async () => 'downloadable' })).toBe(false)
    expect(await prefersOnDeviceRecognition({ available: async () => 'unavailable' })).toBe(false)
    expect(await prefersOnDeviceRecognition({ available: async () => { throw new Error('no') } })).toBe(false)
  })
})
