'use client'

import { motion } from 'framer-motion'
import { ArrowRight, Clock, Mic, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { useNav } from '@/components/nav'
import SubTabs from '@/components/SubTabs'
import { Btn, Card, Chip, CodePill, Rise, Stagger, cx } from '@/components/ui'
import { usePractice } from '@/components/practice'
import { frameworks, scenarios } from '@/data/data'
import { personalizeScenario } from '@/lib/personalize'

export function Dots({ n, max = 3, color = '#F4623A' }: { n: number; max?: number; color?: string }) {
  return <span className="inline-flex gap-1">{Array.from({ length: max }).map((_, i) => <span key={i} className="h-2 w-2 rounded-full" style={{ background: i < n ? color : '#E8DDCB' }} />)}</span>
}

export default function Scenarios() {
  const { go } = useNav()
  const { state } = usePractice()
  const rooms = scenarios.map((s) => personalizeScenario(s, state.meetings, !state.sample))
  const filters = ['All', ...Array.from(new Set(rooms.map((s) => s.situation)))]
  const [f, setF] = useState('All')
  const list = rooms.filter((s) => f === 'All' || s.situation === f)
  return (
    <Stagger className="mx-auto max-w-6xl px-5 lg:px-10 pt-6 lg:pt-10">
      <Rise><SubTabs group="practice" /></Rise>
      <Rise><Chip tone="coral"><Mic size={12} /> Scenario rehearsal</Chip>
        <h1 className="display text-4xl sm:text-5xl font-semibold mt-3">Rehearse the room before you’re in it.</h1>
        <p className="text-ink-soft text-lg mt-2 max-w-2xl">Role-neutral situations, filled with your own meetings and stakeholders. An AI stakeholder asks by voice, interrupts, and pushes back.</p></Rise>

      <Rise className="mt-6"><div className="rounded-[28px] bg-white border border-line shadow-soft p-5">
        <div className="flex items-center gap-2 text-sm font-bold"><Sparkles size={16} className="text-coral" /> Personalised from your 3 recurring meetings</div>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">{state.meetings.map((m) => (
          <div key={m.id} className="rounded-2xl bg-cream p-3.5 flex items-center gap-3"><CodePill code={m.country} /><div className="min-w-0"><div className="font-semibold text-sm truncate">{m.name}</div><div className="text-xs text-ink-soft truncate">{m.who} · {m.cadence}</div></div></div>))}</div>
      </div></Rise>

      <Rise className="mt-6 -mx-5 px-5 overflow-x-auto no-scrollbar"><div className="flex gap-2 w-max">
        {filters.map((x) => <button key={x} onClick={() => setF(x)} className={cx('relative rounded-full px-4 h-10 text-sm font-semibold whitespace-nowrap transition-colors', f === x ? 'text-cream' : 'bg-white border border-line text-ink-soft hover:text-ink')}>
          {f === x && <motion.span layoutId="filter-pill" className="absolute inset-0 rounded-full bg-ink" />}<span className="relative">{x}</span></button>)}
      </div></Rise>

      <motion.div layout className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        {list.map((s, i) => (
          <motion.div key={s.id} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
            <Card whileHover={{ y: -4 }} className="p-6 h-full flex flex-col cursor-pointer hover:shadow-pop transition-shadow" onClick={() => go('rehearsal', { scenario: s.id })}>
              <div className="flex items-center justify-between"><Chip tone="coral">{s.situation}</Chip><span className="text-xs font-semibold text-ink-mute flex items-center gap-1"><Clock size={13} /> {s.mins} min</span></div>
              <h3 className="display text-2xl font-semibold mt-3 leading-snug">{s.title}</h3>
              <p className="text-ink-soft mt-1.5">{s.blurb}</p>
              <div className="mt-4 rounded-2xl bg-cream p-3.5 flex items-center gap-3">
                <div className="h-11 w-11 rounded-full grid place-items-center text-white font-display font-semibold bg-gradient-to-br from-coral to-[#2A1F3D] shrink-0">{s.who.split(' ').map((n) => n[0]).join('')}</div>
                <div className="min-w-0"><div className="font-semibold text-sm">{s.who} <CodePill code={s.country} /></div><div className="text-xs text-ink-soft">{s.role} · {s.city} · {s.accent}</div></div>
              </div>
              <div className="mt-4 flex items-center justify-between mt-auto pt-4 flex-wrap gap-2">
                <div className="flex items-center gap-3 text-xs font-semibold text-ink-soft"><span className="flex items-center gap-1.5">Level <Dots n={s.level} /></span><span>·</span><span>From: {s.from}</span></div>
                <Chip tone="iris">{frameworks.find((x) => x.id === s.framework)!.name}</Chip>
              </div>
              <div className="mt-4 text-sm font-semibold text-coral-dark flex items-center gap-1.5">Rehearse now <ArrowRight size={15} /></div>
            </Card>
          </motion.div>
        ))}
      </motion.div>
      <div className="mt-8 text-center"><Btn variant="white" onClick={() => go('prep')}>Need a plan for a specific meeting? Try prep mode</Btn></div>
    </Stagger>
  )
}
