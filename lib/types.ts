export type Screen =
  | 'landing' | 'onboarding' | 'home' | 'session' | 'scenarios' | 'rehearsal'
  | 'accent' | 'frameworks' | 'framework' | 'progress' | 'weekly' | 'prep'
  | 'grammar' | 'videos' | 'video' | 'senior' | 'culture' | 'elevator' | 'compare'
  | 'audiences' | 'plain' | 'stakeholders'

export interface Params {
  scenario?: string
  framework?: string
  id?: string
  mode?: string
  opener?: string
}

export type Tone = 'coral' | 'iris' | 'mint' | 'sun'

export interface WordStamp {
  word: string
  start: number
  end: number
}

export interface MarkedWord {
  word: string
  kind: 'n' | 'f' | 'h'
}

export interface GrammarNote {
  id: string
  cat: string
  tone: Tone
  said: string
  wrong: string
  instead: string
  right: string
  why: string
  from: string
}

export interface DeliveryStats {
  wordCount: number
  durationSec: number
  pace: number
  fillerCount: number
  fillersPerMin: number
  pauseCount: number
  pausesPer100: number
  pauses: number
  hedgeCount: number
  marked: MarkedWord[]
}

export interface ScoreResult extends DeliveryStats {
  structure: number
  conciseness: number
  clarity: number
  takeaway: string
  askAtSec: number | null
  fixes: GrammarNote[]
  source: 'local' | 'ai'
  reliability: {
    pace: 'high'
    fillers: 'high'
    pauses: 'high'
    structure: 'medium'
    conciseness: 'medium'
    clarity: 'medium'
  }
}

export interface Profile {
  name: string
  full: string
  role: string
  company: string
  practiceTime: string
  goals: string[]
  grammarEnabled: boolean
  onboarded: boolean
  email?: string
}

export interface Meeting {
  id: string
  name: string
  who: string
  title: string
  country: string
  city: string
  purpose: string
  cadence: string
}

export type SessionKind = 'daily' | 'baseline' | 'elevator' | 'rehearsal' | 'listen'

export interface PracticeSession {
  id: string
  at: string
  kind: SessionKind
  minutes: number
  prompt?: string
  transcript?: string
  framework?: string
  score?: ScoreResult
}

export interface Series {
  weeks: string[]
  pace: number[]
  fillers: number[]
  pauses: number[]
  structure: number[]
  concise: number[]
  clarity: number[]
}

export interface ListenStat {
  acc: number
  attempts: number
  correct: number
}

export interface CompareClip {
  date: string
  text: string
  fillers: string[]
}

export interface AppState {
  version: 1
  sample: boolean
  profile: Profile
  meetings: Meeting[]
  streak: number
  longest: number
  lastCompleted: string | null
  minutesTotal: number
  minutesWeek: number
  sessionsTotal: number
  sessionsWeek: number
  weekKey: string
  calendar: number[]
  series: Series
  listening: Record<string, ListenStat>
  liveSessions: PracticeSession[]
  userFixes: GrammarNote[]
  frameworkMastery: Record<string, number>
}

export interface NewSession {
  id?: string
  kind: SessionKind
  minutes: number
  prompt?: string
  transcript?: string
  framework?: string
  score?: ScoreResult
  fixes?: GrammarNote[]
}
