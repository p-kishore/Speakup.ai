'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { doneToday as isDone } from '@/lib/progress'
import { completeInState, freshState, loadState, saveState, seedState } from '@/lib/store'
import { pullOrPush, pushRemote } from '@/lib/sync'
import { createBrowserSupabase } from '@/lib/supabase/client'
import type { AppState, Meeting, NewSession, Profile } from '@/lib/types'

interface PracticeValue {
  ready: boolean
  state: AppState
  doneToday: boolean
  email: string | null
  configured: boolean
  completeSession: (session: NewSession) => void
  replaceState: (next: AppState) => void
  startFresh: (profile: Profile, meetings: Meeting[], first?: NewSession) => void
  resetSample: () => void
  recordListen: (accentId: string, correct: boolean) => void
  setGrammarEnabled: (on: boolean) => void
  signOut: () => Promise<void>
}

const Ctx = createContext<PracticeValue | null>(null)

export function PracticeProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState | null>(null)
  const [email, setEmail] = useState<string | null>(null)
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY))

  const commit = useCallback((next: AppState) => {
    setState(next)
    saveState(next)
    const supabase = createBrowserSupabase()
    if (!supabase) return
    void supabase.auth.getUser().then(({ data }) => {
      if (data.user && next.profile.onboarded) void pushRemote(data.user.id, next)
    })
  }, [])

  useEffect(() => {
    let cancel = false
    const local = loadState()
    setState(local)
    const supabase = createBrowserSupabase()
    if (!supabase) return
    void pullOrPush(local).then(({ state: next, email: mail }) => {
      if (cancel) return
      setEmail(mail)
      setState(next)
      saveState(next)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user.email ?? null)
    })
    return () => {
      cancel = true
      sub.subscription.unsubscribe()
    }
  }, [])

  const value = useMemo<PracticeValue>(() => {
    const current = state ?? seedState()
    return {
      ready: state !== null,
      state: current,
      doneToday: state ? isDone(state) : false,
      email,
      configured,
      completeSession: (session) => { if (state) commit(completeInState(state, session)) },
      replaceState: commit,
      startFresh: (profile, meetings, first) => {
        let next = freshState({ profile: { ...profile, onboarded: true }, meetings })
        if (first) next = completeInState(next, first)
        commit(next)
      },
      resetSample: () => {
        const seed = seedState()
        commit(seed)
      },
      recordListen: (accentId, correct) => {
        if (!state) return
        const prev = state.listening[accentId] || { acc: 0, attempts: 0, correct: 0 }
        const attempts = prev.attempts + 1
        const right = prev.correct + (correct ? 1 : 0)
        commit({
          ...state,
          listening: { ...state.listening, [accentId]: { attempts, correct: right, acc: Math.round((right / attempts) * 100) } },
        })
      },
      setGrammarEnabled: (on) => {
        if (!state) return
        commit({ ...state, profile: { ...state.profile, grammarEnabled: on } })
      },
      signOut: async () => {
        const supabase = createBrowserSupabase()
        await supabase?.auth.signOut()
        setEmail(null)
      },
    }
  }, [state, email, configured, commit])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function usePractice() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('usePractice must be used inside PracticeProvider')
  return ctx
}
