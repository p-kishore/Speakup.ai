import type { Scenario } from '@/data/data'
import type { Meeting } from './types'

export function personName(who: string) {
  return who.split(',')[0].trim()
}

export function personalizeScenario(scenario: Scenario, meetings: Meeting[], enabled: boolean): Scenario {
  if (!enabled) return scenario
  const meeting = meetings.find((m) => m.country === scenario.country)
  if (!meeting) return scenario
  const who = personName(meeting.who)
  const first = who.split(' ')[0]
  const oldFirst = scenario.who.split(' ')[0]
  const swap = (s: string) => s.replaceAll(scenario.who, who).replaceAll(oldFirst, first)
  return {
    ...scenario,
    who,
    role: meeting.title || scenario.role,
    city: meeting.city || scenario.city,
    country: meeting.country,
    from: meeting.name,
    script: {
      ai0: swap(scenario.script.ai0),
      user0: swap(scenario.script.user0),
      aiInt: swap(scenario.script.aiInt),
      user1: swap(scenario.script.user1),
      ai2: swap(scenario.script.ai2),
      user2: swap(scenario.script.user2),
      hint: scenario.script.hint,
    },
  }
}
