import { scoreAll } from './scoring'
import type { ScoreResult, WordStamp } from './types'

export async function requestScore(input: { text: string; words?: WordStamp[]; durationSec?: number; framework?: string }): Promise<ScoreResult> {
  const local = scoreAll(input)
  try {
    const res = await fetch('/api/score', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    })
    if (!res.ok) return local
    const data = await res.json()
    return (data.score as ScoreResult) || local
  } catch {
    return local
  }
}
