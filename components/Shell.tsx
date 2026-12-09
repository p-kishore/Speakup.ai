'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { BookOpen, CalendarClock, Flame, Headphones, Home, Mic2, Play, TrendingUp, Sparkles } from 'lucide-react'
import type { ReactNode } from 'react'
import { useNav } from '@/components/nav'
import type { Screen } from '@/lib/types'
import { usePractice } from './practice'
import { Btn, Logo, cx } from './ui'

const items: { label: string; icon: typeof Home; screens: Screen[]; to: Screen }[] = [
  { label: 'Today', icon: Home, screens: ['home'], to: 'home' },
  { label: 'Practice', icon: Mic2, screens: ['scenarios', 'rehearsal', 'culture', 'elevator', 'audiences'], to: 'scenarios' },
  { label: 'Listen', icon: Headphones, screens: ['accent'], to: 'accent' },
  { label: 'Learn', icon: BookOpen, screens: ['frameworks', 'framework', 'videos', 'video', 'grammar', 'senior', 'plain', 'stakeholders'], to: 'frameworks' },
  { label: 'Progress', icon: TrendingUp, screens: ['progress', 'weekly', 'compare'], to: 'progress' },
]

export default function Shell({ children, hideNav }: { children: ReactNode; hideNav?: boolean }) {
  const { screen, go, streak } = useNav()
  const { state, ready, email, configured } = usePractice()
  const user = state.profile
  const hide = hideNav || screen === 'session' || screen === 'rehearsal'
  return (
    <div className="min-h-screen">
      {!hide && (
        <aside className="hidden lg:flex fixed inset-y-0 left-0 w-[264px] flex-col px-5 py-6 border-r border-line bg-cream/80 backdrop-blur z-30">
          <button onClick={() => go('landing')} className="px-2 mb-8 text-left" aria-label="Speakup home"><Logo /></button>
          <nav className="flex flex-col gap-1">
            {items.map((it) => {
              const active = it.screens.includes(screen)
              return (
                <button key={it.label} onClick={() => go(it.to)} aria-current={active ? 'page' : undefined} className={cx('relative flex items-center gap-3 h-12 px-4 rounded-2xl text-[15px] font-semibold transition-colors', active ? 'text-ink' : 'text-ink-soft hover:text-ink')}>
                  {active && <motion.span layoutId="side-active" className="absolute inset-0 rounded-2xl bg-white border border-line shadow-soft" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                  <it.icon size={20} className="relative" strokeWidth={active ? 2.4 : 2} />
                  <span className="relative">{it.label}</span>
                </button>
              )
            })}
            <div className="h-px bg-line my-3" />
            <button onClick={() => go('prep')} className={cx('relative flex items-center gap-3 h-12 px-4 rounded-2xl text-[15px] font-semibold', screen === 'prep' ? 'text-ink' : 'text-ink-soft hover:text-ink')}>
              {screen === 'prep' && <motion.span layoutId="side-active" className="absolute inset-0 rounded-2xl bg-white border border-line shadow-soft" />}
              <CalendarClock size={20} className="relative" /><span className="relative whitespace-nowrap">Meeting prep</span>
              <span className="relative ml-auto rounded-full bg-coral text-white text-[10px] font-bold px-2 py-0.5">Thu</span>
            </button>
          </nav>
          <div className="mt-auto space-y-4">
            <div className="rounded-3xl bg-ink text-cream p-4 relative overflow-hidden">
              <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-coral/40 blur-2xl" />
              <div className="flex items-center gap-2 text-sun font-bold text-sm"><Flame size={18} fill="#FFB938" /> {ready ? streak : '–'}-day streak</div>
              <p className="text-xs text-cream/70 mt-1 mb-3">10 minutes keeps it alive.</p>
              <Btn size="sm" className="w-full" onClick={() => go('session')}><Play size={14} fill="currentColor" /> Start session</Btn>
            </div>
            <div className="flex items-center gap-3 px-2">
              <Link href="/login" className="flex items-center gap-3 px-2 text-left w-full rounded-2xl" aria-label="Account">
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-coral to-iris grid place-items-center text-white font-bold">{(user.name || 'S').slice(0, 1)}</div>
              <div className="leading-tight min-w-0"><div className="text-sm font-semibold truncate">{user.full || user.name}</div><div className="text-xs text-ink-mute truncate">{email ? email : configured ? 'Sign in to save' : ready && state.sample ? 'Sample workspace' : user.role}</div></div>
            </Link>
            </div>
          </div>
        </aside>
      )}

      {!hide && (
        <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between gap-2 px-3.5 sm:px-5 h-14 bg-cream/85 backdrop-blur border-b border-line">
          <button onClick={() => go('landing')} className="shrink min-w-0"><Logo size={22} /></button>
          <div className="flex items-center gap-2 shrink-0">
            <button onClick={() => go('prep')} aria-label="Meeting prep" className="h-9 w-9 grid place-items-center rounded-full bg-white border border-line"><CalendarClock size={17} /></button>
            <div className="flex items-center gap-1.5 rounded-full bg-sun-soft px-3 h-9 text-sm font-bold text-[#7A4E00]" aria-label={`${streak} day streak`}><Flame size={16} fill="#FFB938" className="text-sun" /> {ready ? streak : '–'}</div>
          </div>
        </header>
      )}

      <main id="content" className={cx('overflow-x-clip', !hide && 'lg:pl-[264px] pb-28 lg:pb-12')}>{children}</main>

      {!hide && (
        <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 safe-b bg-white/95 backdrop-blur border-t border-line">
          <div className="grid grid-cols-5 px-2 pt-2 pb-3">
            {items.map((it) => {
              const active = it.screens.includes(screen)
              return (
                <button key={it.label} onClick={() => go(it.to)} aria-current={active ? 'page' : undefined} className="relative flex flex-col items-center gap-1 py-1.5">
                  {active && <motion.span layoutId="tab-pill" className="absolute top-0 h-8 w-14 rounded-full bg-coral-soft" transition={{ type: 'spring', stiffness: 420, damping: 32 }} />}
                  <it.icon size={21} className={cx('relative mt-1', active ? 'text-coral-dark' : 'text-ink-soft')} strokeWidth={active ? 2.4 : 2} />
                  <span className={cx('relative text-[11px] font-semibold', active ? 'text-ink' : 'text-ink-mute')}>{it.label}</span>
                </button>
              )
            })}
          </div>
        </nav>
      )}
      <span className="sr-only"><Sparkles /></span>
    </div>
  )
}
