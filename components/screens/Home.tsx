'use client'

import { motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, AudioLines, CalendarClock, Check, Clock, Feather, Flame, Globe2, Headphones, Mic, Play, PlayCircle, Sparkles, Target, TrendingUp, Wand2, Zap } from 'lucide-react'
import { useNav } from '@/components/nav'
import { usePractice } from '@/components/practice'
import { Btn, Card, Chip, CountUp, Meter, Ring, Rise, Stagger, cx } from '@/components/ui'
import { accents, frameworks } from '@/data/data'
import { formatLongDate, greeting, weekdayNarrows } from '@/lib/progress'
import { loadPatterns, planFor, samplePlanEvents, type PlanItem } from '@/lib/plan'
import type { Params, Screen } from '@/lib/types'

const newTiles: { t: string; d: string; cta: string; to: Screen; p?: Params; i: typeof Mic; c: string }[] = [
  { t: 'Today’s grammar fix', d: '“Discuss about” → “discuss”. Taken from Saturday’s drill.', cta: 'Open grammar coach', to: 'grammar', i: Feather, c: 'bg-mint-soft text-mint' },
  { t: 'Video techniques', d: 'Julian Treasure on the vocal toolbox, plus a drill to try it.', cta: 'Watch and practise', to: 'videos', i: PlayCircle, c: 'bg-coral-soft text-coral-dark' },
  { t: 'Say it senior', d: 'Turn a hedged sentence or an email into a crisp spoken line.', cta: 'Rewrite a sentence', to: 'senior', i: Wand2, c: 'bg-iris-soft text-iris' },
  { t: 'Culture drills', d: 'Push back the way London, Chicago, Berlin or Tokyo will hear it.', cta: 'Start with the UK', to: 'culture', i: Globe2, c: 'bg-sun-soft text-[#7A4E00]' },
  { t: '30-second explain', d: 'Headline, why, ask. Beat the clock for a new CFO.', cta: 'Start the clock', to: 'elevator', i: Zap, c: 'bg-coral-soft text-coral-dark' },
  { t: 'Before vs after', d: 'Week 1 vs week 8: fillers from 9.2 to 1.1 per minute.', cta: 'Hear the difference', to: 'compare', i: AudioLines, c: 'bg-mint-soft text-mint' },
]

export default function Home() {
  const { go, streak, doneToday } = useNav()
  const { state, ready } = usePractice()
  const user = state.profile
  const [clock, setClock] = useState<Date | null>(null)
  const [ownPlan, setOwnPlan] = useState<PlanItem[] | null>(null)
  const samplePlan = useMemo(() => planFor(samplePlanEvents()), [])
  useEffect(() => { setClock(new Date()) }, [])
  useEffect(() => {
    if (state.sample) return
    setOwnPlan(planFor(loadPatterns()))
  }, [state.sample, state.sessionsTotal])
  const tomorrow = state.sample ? samplePlan : (ownPlan ?? planFor([]))
  const week = clock ? weekdayNarrows(clock) : ['M', 'T', 'W', 'T', 'F', 'S', 'S']
  const listening = accents.map((a) => ({ ...a, acc: state.listening[a.id]?.acc ?? (state.sample ? a.acc : 0) }))
  const weak = [...listening].sort((a, b) => a.acc - b.acc)[0] || accents[0]
  const mastery = (id: string, fallback: number) => state.frameworkMastery[id] ?? fallback
  return (
    <Stagger className="mx-auto max-w-6xl px-5 lg:px-10 pt-6 lg:pt-10">
      <Rise className="flex flex-wrap items-end justify-between gap-4">
        <div><div className="text-sm font-semibold text-ink-mute">{clock ? formatLongDate(clock) : 'Today'}</div>
          <h1 className="display text-4xl sm:text-5xl font-semibold mt-1">{clock ? greeting(clock) : 'Hello'}, {user.name}.</h1></div>
        <Btn variant="white" className="shrink-0" onClick={() => go('prep')}><CalendarClock size={17} /> <span className="sm:hidden">Thursday prep</span><span className="hidden sm:inline">Thursday prep ready</span></Btn>
      </Rise>
      <Rise className="mt-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {([
            ['Read it back', 'Confirm the number, the date, and the owner after you listen.', 'accent'],
            ['Shape it for the room', 'One update, retold for the listener in front of you.', 'audiences'],
            ['Questions they will ask', 'Find the soft claim, then rehearse the pushback.', 'prep'],
          ] as const).map(([t, d, to]) => (
            <button key={t} type="button" onClick={() => go(to)} className="text-left rounded-3xl bg-white border border-line p-4 min-h-11 hover:bg-sand">
              <div className="font-bold">{t}</div>
              <p className="text-sm text-ink-soft mt-1">{d}</p>
            </button>
          ))}
        </div>
      </Rise>

      {tomorrow.length > 0 && (
        <Rise className="mt-6">
          <Card className="p-5 sm:p-6">
            <Chip tone="iris">Tomorrow’s 10 minutes</Chip>
            <h2 className="display text-2xl sm:text-3xl font-semibold mt-2">{tomorrow.length === 1 && tomorrow[0].title === 'Answer first' ? 'Start with one clear habit.' : 'Built from this week’s weak spots.'}</h2>
            <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {tomorrow.map((item) => (
                <li key={item.title}>
                  <button type="button" onClick={() => go(item.to, item.params)} className="w-full text-left rounded-2xl bg-cream hover:bg-sand p-4 min-h-11">
                    <div className="flex items-center justify-between gap-2"><span className="font-bold">{item.title}</span><span className="text-xs font-semibold text-ink-mute">{item.minutes} min</span></div>
                    <p className="text-sm text-ink-soft mt-1">{item.reason}</p>
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        </Rise>
      )}

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-5">
        {/* Next best action */}
        <Rise>
          <div className="relative overflow-hidden rounded-[36px] bg-ink text-cream p-7 sm:p-9 h-full min-h-[340px] flex flex-col grain">
            <motion.div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-coral/50 blur-3xl" animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 7, repeat: Infinity }} />
            <motion.div className="absolute -left-16 -bottom-24 h-64 w-64 rounded-full bg-iris/40 blur-3xl" animate={{ scale: [1.1, 1, 1.1] }} transition={{ duration: 8, repeat: Infinity }} />
            <div className="relative flex items-center justify-between">
              <Chip tone="coral"><Sparkles size={13} /> Next best action</Chip>
              <span className="text-sm text-cream/60 flex items-center gap-1.5"><Clock size={14} /> 10 min</span>
            </div>
            <h2 className="relative display text-4xl sm:text-5xl font-semibold mt-6 leading-[1.05]">Today: <span className="italic text-coral">answer first.</span></h2>
            <p className="relative text-cream/75 text-lg mt-3 max-w-lg">Your <b className="text-white">structure</b> score has been flat for 3 weeks (58). Today’s drill forces your answer into the first sentence.</p>
            <div className="relative mt-auto pt-8 flex flex-wrap items-center gap-4">
              <Btn size="lg" onClick={() => go('session')}>{doneToday ? 'Practise again' : 'Start today’s session'} <Play size={16} fill="currentColor" /></Btn>
              <div className="flex flex-wrap items-center gap-y-2 gap-2 text-sm text-cream/70">
                {[['2m', 'Warm-up'], ['5m', 'Drill'], ['3m', 'Listen']].map(([m, l], i) => <span key={l} className="flex items-center gap-2">{i > 0 && <span className="h-px w-4 bg-cream/30" />}<span className="rounded-full bg-white/10 px-2.5 py-1 font-semibold text-cream">{m}</span>{l}</span>)}
              </div>
            </div>
          </div>
        </Rise>

        {/* Streak */}
        <Rise>
          <Card className="p-6 h-full">
            <div className="flex items-center justify-between"><div className="flex items-center gap-2 font-bold"><Flame className="text-sun" fill="#FFB938" /> Streak</div>
              {doneToday ? <Chip tone="mint"><Check size={12} strokeWidth={4} /> Done today</Chip> : <Chip tone="sun">Today pending</Chip>}</div>
            <div className="display text-7xl font-semibold mt-2 leading-none"><CountUp to={streak} duration={1} /><span className="text-2xl text-ink-mute ml-2 font-sans font-medium">days</span></div>
            <div className="mt-6 grid grid-cols-7 gap-2">
              {week.map((d, i) => { const filled = (state.calendar[28 + i] === 1) || (i === 6 && doneToday); const today = i === 6; return (
                <div key={i} className="flex flex-col items-center gap-1.5">
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3 + i * 0.06, type: 'spring' }} className={cx('h-9 w-9 rounded-full grid place-items-center', filled ? 'bg-sun text-white' : 'bg-sand', today && !filled && 'ring-2 ring-coral')}>{filled && <Flame size={16} fill="currentColor" />}</motion.div>
                  <span className="text-[11px] font-semibold text-ink-mute">{d}</span></div>) })}
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-cream p-3"><div className="text-xs text-ink-mute font-semibold">This week</div><div className="text-2xl font-bold"><CountUp to={ready ? state.minutesWeek : 0} /> <span className="text-sm font-medium text-ink-mute">min</span></div></div>
              <div className="rounded-2xl bg-cream p-3"><div className="text-xs text-ink-mute font-semibold">Sessions</div><div className="text-2xl font-bold"><CountUp to={ready ? state.sessionsWeek : 0} /> <span className="text-sm font-medium text-ink-mute">of 7</span></div></div>
            </div>
          </Card>
        </Rise>
      </div>

      <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-5">
        <Rise><button onClick={() => go('prep')} className="w-full text-left"><Card className="p-6 h-full hover:shadow-pop transition-shadow bg-coral-soft border-coral/20" whileHover={{ y: -4 }}>
          <div className="flex items-center justify-between"><Chip tone="coral">In 3 days</Chip><CalendarClock className="text-coral-dark" /></div>
          <h3 className="display text-2xl font-semibold mt-4">{state.meetings[0]?.cadence || 'Thursday 10:00'}<br />{state.meetings[0]?.name || 'Steering committee'}</h3>
          <p className="text-ink-soft text-sm mt-2">{state.meetings[0]?.who || 'Eleanor Whitcombe'}, {state.meetings[0]?.country || 'UK'}. Build a 15-min rehearsal for this exact room.</p>
          <div className="mt-4 font-semibold text-coral-dark flex items-center gap-1.5 text-sm">Start prep <ArrowRight size={15} /></div></Card></button></Rise>

        <Rise><button onClick={() => go('accent')} className="w-full text-left"><Card className="p-6 h-full hover:shadow-pop transition-shadow" whileHover={{ y: -4 }}>
          <div className="flex items-center justify-between"><Chip tone="iris">Weak spot</Chip><Headphones className="text-iris" /></div>
          <div className="flex items-center gap-4 mt-4"><Ring value={weak.acc} size={76} stroke={9} color="#5B4BF0"><span className="font-bold"><CountUp to={weak.acc} suffix="%" /></span></Ring>
            <div><h3 className="display text-2xl font-semibold leading-tight">{weak.name}</h3><p className="text-sm text-ink-soft">Listening accuracy</p></div></div>
          <p className="text-ink-soft text-sm mt-3">{weak.acc === 0 && !state.sample ? 'Your first clips will start this map.' : 'Numbers and names trip you up most. Next listen clips lean here.'}</p></Card></button></Rise>

        <Rise><button onClick={() => go('weekly')} className="w-full text-left"><Card className="p-6 h-full hover:shadow-pop transition-shadow" whileHover={{ y: -4 }}>
          <div className="flex items-center justify-between"><Chip tone="mint">Weekly report</Chip><TrendingUp className="text-mint" /></div>
          <h3 className="display text-2xl font-semibold mt-4 leading-snug">Fillers down from 9 to 5 per minute.</h3>
          <p className="text-ink-soft text-sm mt-2">Structure is still flat. Focus on answer-first this week.</p>
          <div className="mt-4 font-semibold text-mint flex items-center gap-1.5 text-sm">Read report <ArrowRight size={15} /></div></Card></button></Rise>
      </div>

      <Rise className="mt-8"><div className="flex items-end justify-between gap-3"><div><Chip tone="coral"><Sparkles size={12} /> New in Speakup</Chip><h2 className="display text-2xl sm:text-3xl font-semibold mt-2">Six new ways to practise</h2></div></div></Rise>
      <Rise className="mt-4 -mx-5 px-5 overflow-x-auto no-scrollbar lg:overflow-visible"><div className="flex lg:grid lg:grid-cols-3 gap-3 w-max lg:w-auto">
        {newTiles.map((t, i) => (
          <motion.button key={t.t} whileHover={{ y: -5 }} whileTap={{ scale: 0.98 }} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.05 }} onClick={() => go(t.to, t.p || {})}
            className="w-[240px] lg:w-auto shrink-0 text-left rounded-[24px] bg-white border border-line shadow-soft p-5 hover:shadow-pop transition-shadow">
            <div className={cx('h-11 w-11 rounded-2xl grid place-items-center', t.c)}><t.i size={20} /></div>
            <div className="font-bold mt-3">{t.t}</div><p className="text-sm text-ink-soft mt-1 leading-snug">{t.d}</p>
            <div className="mt-3 text-xs font-bold text-coral-dark flex items-center gap-1">{t.cta} <ArrowRight size={13} /></div>
          </motion.button>))}
      </div></Rise>

      <div className="mt-5 grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-5">
        <Rise><Card className="p-6">
          <div className="flex items-center justify-between mb-4"><h3 className="font-bold text-lg flex items-center gap-2"><Mic size={18} className="text-coral" /> Rehearse your rooms</h3><button onClick={() => go('scenarios')} className="text-sm font-semibold text-coral-dark">All scenarios</button></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[['s1', 'Status update to Eleanor', 'Thursday steering committee · UK'], ['s2', 'Push back on the 15th deadline', 'Client status call · US']].map(([id, t, s]) => (
              <button key={id} onClick={() => go('rehearsal', { scenario: id })} className="text-left rounded-2xl bg-cream hover:bg-sand transition-colors p-4 group">
                <div className="font-semibold">{t}</div><div className="text-sm text-ink-soft mt-0.5">{s}</div>
                <div className="mt-3 text-sm font-semibold text-coral-dark flex items-center gap-1 group-hover:gap-2 transition-all">Rehearse <ArrowRight size={14} /></div></button>
            ))}
          </div>
        </Card></Rise>
        <Rise><Card className="p-6">
          <div className="flex items-center justify-between mb-4"><h3 className="font-bold text-lg flex items-center gap-2"><Target size={18} className="text-coral" /> Framework mastery</h3></div>
          <div className="space-y-4">{frameworks.slice(0, 4).map((f, i) => (
            <button key={f.id} onClick={() => go('framework', { framework: f.id })} className="w-full text-left"><div className="flex justify-between text-sm font-semibold mb-1.5"><span>{f.name}</span><span className="text-ink-mute">{mastery(f.id, f.mastery)}%</span></div><Meter value={mastery(f.id, f.mastery)} delay={0.2 + i * 0.1} /></button>))}</div>
        </Card></Rise>
      </div>
      <p className="text-center text-xs text-ink-mute mt-10">{state.sample ? `Sample workspace · ${user.company}` : 'Your practice, saved on this device until you sign in.'}</p>
    </Stagger>
  )
}
