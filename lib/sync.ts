import { createBrowserSupabase } from '@/lib/supabase/client'
import type { AppState, GrammarNote, Meeting, PracticeSession } from './types'

type Row = Record<string, unknown>

export async function currentUser() {
  const supabase = createBrowserSupabase()
  if (!supabase) return null
  const { data } = await supabase.auth.getUser()
  return data.user
}

export async function pullOrPush(local: AppState): Promise<{ state: AppState; email: string | null }> {
  const supabase = createBrowserSupabase()
  if (!supabase) return { state: local, email: null }
  const { data } = await supabase.auth.getUser()
  const user = data.user
  if (!user) return { state: local, email: null }
  const email = user.email ?? null
  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle()
  if (profile && profile.onboarded) {
    const remote = await loadRemote(user.id, profile as Row, email)
    return { state: remote ?? { ...local, profile: { ...local.profile, email: email || undefined } }, email }
  }
  if (!local.sample && local.profile.onboarded) {
    await pushRemote(user.id, { ...local, profile: { ...local.profile, email: email || local.profile.email } })
  }
  return { state: { ...local, profile: { ...local.profile, email: email || undefined } }, email }
}

export async function pushRemote(userId: string, state: AppState) {
  const supabase = createBrowserSupabase()
  if (!supabase) return
  const p = state.profile
  await supabase.from('profiles').upsert({
    id: userId,
    email: p.email ?? null,
    preferred_name: p.name,
    full_name: p.full,
    role: p.role,
    company: p.company,
    practice_time: p.practiceTime,
    goals: p.goals,
    grammar_enabled: p.grammarEnabled,
    onboarded: p.onboarded,
    updated_at: new Date().toISOString(),
  })
  if (state.meetings.length) {
    await supabase.from('meetings').upsert(state.meetings.map((m, i) => ({
      user_id: userId,
      client_id: m.id,
      name: m.name,
      who: m.who,
      title: m.title,
      country: m.country,
      city: m.city,
      purpose: m.purpose,
      cadence: m.cadence,
      position: i,
    })))
  }
  await supabase.from('streaks').upsert({
    user_id: userId,
    current_streak: state.streak,
    longest_streak: state.longest,
    last_completed: state.lastCompleted,
    minutes_total: state.minutesTotal,
    minutes_week: state.minutesWeek,
    sessions_total: state.sessionsTotal,
    sessions_week: state.sessionsWeek,
    week_key: state.weekKey,
    calendar: state.calendar,
    series: state.series,
    listening: state.listening,
    framework_mastery: state.frameworkMastery,
    sample: state.sample,
  })
  const sessions = state.liveSessions.slice(0, 20)
  if (sessions.length) {
    await supabase.from('practice_sessions').upsert(sessions.map(sessionRow(userId)))
  }
  if (state.userFixes.length) {
    await supabase.from('grammar_notes').upsert(state.userFixes.map((f) => ({
      user_id: userId,
      client_id: f.id,
      category: f.cat,
      tone: f.tone,
      said: f.said,
      wrong: f.wrong,
      instead: f.instead,
      right_text: f.right,
      why: f.why,
      source: f.from,
    })))
  }
}

function sessionRow(userId: string) {
  return (s: PracticeSession) => ({
    user_id: userId,
    client_id: s.id,
    kind: s.kind,
    happened_at: s.at,
    minutes: s.minutes,
    prompt: s.prompt ?? null,
    transcript: s.transcript ?? null,
    framework: s.framework ?? null,
    pace_wpm: s.score?.pace ?? null,
    fillers_per_min: s.score?.fillersPerMin ?? null,
    pauses_score: s.score?.pauses ?? null,
    structure_score: s.score?.structure ?? null,
    conciseness_score: s.score?.conciseness ?? null,
    clarity_score: s.score?.clarity ?? null,
    takeaway: s.score?.takeaway ?? null,
    details: s.score ?? {},
  })
}

async function loadRemote(userId: string, profile: Row, email: string | null): Promise<AppState | null> {
  const supabase = createBrowserSupabase()
  if (!supabase) return null
  const [{ data: streak }, { data: meetings }, { data: sessions }, { data: notes }] = await Promise.all([
    supabase.from('streaks').select('*').eq('user_id', userId).maybeSingle(),
    supabase.from('meetings').select('*').eq('user_id', userId).order('position'),
    supabase.from('practice_sessions').select('*').eq('user_id', userId).order('happened_at', { ascending: false }).limit(40),
    supabase.from('grammar_notes').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(12),
  ])
  const s = (streak || {}) as Row
  const series = (s.series as AppState['series']) || { weeks: [], pace: [], fillers: [], pauses: [], structure: [], concise: [], clarity: [] }
  return {
    version: 1,
    sample: Boolean(s.sample),
    profile: {
      name: String(profile.preferred_name || 'there'),
      full: String(profile.full_name || ''),
      role: String(profile.role || ''),
      company: String(profile.company || ''),
      practiceTime: String(profile.practice_time || 'Morning'),
      goals: (profile.goals as string[]) || [],
      grammarEnabled: profile.grammar_enabled !== false,
      onboarded: Boolean(profile.onboarded),
      email: email || undefined,
    },
    meetings: ((meetings || []) as Row[]).map(meetingFrom),
    streak: Number(s.current_streak || 0),
    longest: Number(s.longest_streak || 0),
    lastCompleted: (s.last_completed as string) || null,
    minutesTotal: Number(s.minutes_total || 0),
    minutesWeek: Number(s.minutes_week || 0),
    sessionsTotal: Number(s.sessions_total || 0),
    sessionsWeek: Number(s.sessions_week || 0),
    weekKey: String(s.week_key || ''),
    calendar: (s.calendar as number[]) || Array(35).fill(0),
    series,
    listening: (s.listening as AppState['listening']) || {},
    frameworkMastery: (s.framework_mastery as Record<string, number>) || {},
    liveSessions: ((sessions || []) as Row[]).map(sessionFrom),
    userFixes: ((notes || []) as Row[]).map(noteFrom),
  }
}

function meetingFrom(m: Row): Meeting {
  return {
    id: String(m.client_id),
    name: String(m.name || ''),
    who: String(m.who || ''),
    title: String(m.title || ''),
    country: String(m.country || ''),
    city: String(m.city || ''),
    purpose: String(m.purpose || ''),
    cadence: String(m.cadence || ''),
  }
}

function sessionFrom(s: Row): PracticeSession {
  return {
    id: String(s.client_id),
    at: String(s.happened_at),
    kind: s.kind as PracticeSession['kind'],
    minutes: Number(s.minutes || 0),
    prompt: (s.prompt as string) || undefined,
    transcript: (s.transcript as string) || undefined,
    framework: (s.framework as string) || undefined,
    score: (s.details as PracticeSession['score']) || undefined,
  }
}

function noteFrom(n: Row): GrammarNote {
  return {
    id: String(n.client_id),
    cat: String(n.category),
    tone: (n.tone as GrammarNote['tone']) || 'coral',
    said: String(n.said),
    wrong: String(n.wrong),
    instead: String(n.instead),
    right: String(n.right_text),
    why: String(n.why),
    from: String(n.source || ''),
  }
}

export async function uploadRecording(blob: Blob, sessionClientId: string, transcript: string, words: unknown, duration: number) {
  const supabase = createBrowserSupabase()
  if (!supabase) return null
  const { data } = await supabase.auth.getUser()
  if (!data.user) return null
  const path = `${data.user.id}/${sessionClientId}.webm`
  const up = await supabase.storage.from('recordings').upload(path, blob, { contentType: blob.type || 'audio/webm', upsert: true })
  if (up.error) return null
  await supabase.from('recordings').insert({
    user_id: data.user.id,
    session_client_id: sessionClientId,
    storage_path: path,
    duration_sec: duration,
    transcript,
    words,
  })
  return path
}
