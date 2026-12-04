'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react'
import type { Params, Screen } from '@/lib/types'
import { usePractice } from './practice'

export function screenFromPath(path: string): Screen {
  if (path.startsWith('/practice/rehearsal')) return 'rehearsal'
  if (path.startsWith('/practice/culture')) return 'culture'
  if (path.startsWith('/practice/explain')) return 'elevator'
  if (path.startsWith('/practice/audiences')) return 'audiences'
  if (path === '/practice') return 'scenarios'
  if (path.startsWith('/learn/videos')) return 'videos'
  if (path.startsWith('/learn/video')) return 'video'
  if (path.startsWith('/learn/framework')) return 'framework'
  if (path.startsWith('/learn/grammar')) return 'grammar'
  if (path.startsWith('/learn/senior')) return 'senior'
  if (path.startsWith('/learn/plain')) return 'plain'
  if (path.startsWith('/learn/stakeholders')) return 'stakeholders'
  if (path === '/learn') return 'frameworks'
  if (path.startsWith('/progress/weekly')) return 'weekly'
  if (path.startsWith('/progress/compare')) return 'compare'
  if (path === '/progress') return 'progress'
  if (path.startsWith('/listen')) return 'accent'
  if (path.startsWith('/session')) return 'session'
  if (path.startsWith('/prep')) return 'prep'
  if (path.startsWith('/onboarding')) return 'onboarding'
  if (path.startsWith('/today')) return 'home'
  if (path.startsWith('/login')) return 'landing'
  return 'landing'
}

export function hrefFor(screen: Screen, p: Params = {}) {
  switch (screen) {
    case 'landing': return '/'
    case 'onboarding': return '/onboarding'
    case 'home': return '/today'
    case 'session': return '/session'
    case 'scenarios': return '/practice'
    case 'rehearsal': {
      const q = new URLSearchParams({ scenario: p.scenario || 's1' })
      if (p.opener) q.set('opener', p.opener)
      return `/practice/rehearsal?${q.toString()}`
    }
    case 'accent': return '/listen'
    case 'frameworks': return '/learn'
    case 'framework': return `/learn/framework?framework=${encodeURIComponent(p.framework || 'bluf')}`
    case 'progress': return '/progress'
    case 'weekly': return '/progress/weekly'
    case 'prep': return '/prep'
    case 'grammar': return '/learn/grammar'
    case 'videos': return '/learn/videos'
    case 'video': return `/learn/video?id=${encodeURIComponent(p.id || 'treasure')}`
    case 'senior': return p.mode ? `/learn/senior?mode=${encodeURIComponent(p.mode)}` : '/learn/senior'
    case 'culture': return p.id ? `/practice/culture?id=${encodeURIComponent(p.id)}` : '/practice/culture'
    case 'elevator': return '/practice/explain'
    case 'compare': return '/progress/compare'
    case 'audiences': return '/practice/audiences'
    case 'plain': return '/learn/plain'
    case 'stakeholders': return '/learn/stakeholders'
    default: return '/today'
  }
}

interface NavState {
  screen: Screen
  params: Params
  go: (s: Screen, p?: Params) => void
  streak: number
  doneToday: boolean
  completeSession: () => void
}

const NavCtx = createContext<NavState | null>(null)

export function NavProvider({ children }: { children: ReactNode }) {
  const router = useRouter()
  const path = usePathname()
  const sp = useSearchParams()
  const practice = usePractice()
  const screen = screenFromPath(path || '/')
  const params = useMemo<Params>(() => ({
    scenario: sp.get('scenario') || undefined,
    framework: sp.get('framework') || undefined,
    id: sp.get('id') || undefined,
    mode: sp.get('mode') || undefined,
    opener: sp.get('opener') || undefined,
  }), [sp])
  const go = useCallback((s: Screen, p: Params = {}) => {
    router.push(hrefFor(s, p))
  }, [router])
  const completeSession = useCallback(() => {
    practice.completeSession({ kind: 'daily', minutes: 10 })
  }, [practice])
  const value = useMemo<NavState>(() => ({
    screen,
    params,
    go,
    streak: practice.ready ? practice.state.streak : 0,
    doneToday: practice.doneToday,
    completeSession,
  }), [screen, params, go, practice, completeSession])
  return <NavCtx.Provider value={value}>{children}</NavCtx.Provider>
}

export function useNav() {
  const ctx = useContext(NavCtx)
  if (!ctx) throw new Error('useNav must be used inside NavProvider')
  return ctx
}
