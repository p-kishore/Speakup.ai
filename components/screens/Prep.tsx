'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, CalendarClock, Check, Headphones, Loader2, Mic, RotateCcw, Sparkles, Target, Volume2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNav } from '@/components/nav'
import { Btn, Card, Chip, Rise, Stagger, cx } from '@/components/ui'
import { radar } from '@/lib/radar'

const days = ['Tue', 'Wed', 'Thu', 'Fri']
const kinds = ['Steering committee', 'Status update', 'Client escalation', '1:1 with senior', 'Budget review']
const who = ['UK director', 'US VP', 'German lead', 'Singapore client', 'Middle-East sponsor']

export default function Prep() {
  const { go } = useNav()
  const [day, setDay] = useState('Thu'); const [kind, setKind] = useState('Steering committee'); const [w, setW] = useState('UK director')
  const [topic, setTopic] = useState('Migration is amber; I need a decision on the test environment')
  const [agenda, setAgenda] = useState('')
  const [planSteps, setPlanSteps] = useState<{ m: number; t: string; d: string }[] | null>(null)
  const [phase, setPhase] = useState<'form' | 'build' | 'plan'>('form')
  const [n, setN] = useState(0)
  const lines = ['Reading the room: ' + kind.toLowerCase() + ', ' + w, 'Picking frameworks: Answer first, Soft pushback', 'Selecting accent clips: British (RP), Northern, Scottish', 'Drafting likely questions from your topic']
  useEffect(() => {
    if (phase !== 'build') return
    setN(0)
    const t = setInterval(() => setN((x) => x + 1), 700)
    void fetch('/api/prep', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ day, kind, who: w, topic, agenda }) })
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data?.steps)) setPlanSteps(data.steps.map((s: { minutes: number; title: string; detail: string }) => ({ m: s.minutes, t: s.title, d: s.detail })))
      })
      .catch(() => {})
    return () => clearInterval(t)
  }, [phase, day, kind, w, topic, agenda])
  useEffect(() => { if (phase === 'build' && n >= lines.length) { const t = setTimeout(() => setPhase('plan'), 500); return () => clearTimeout(t) } }, [n, phase, lines.length])

  const plan = [
    { m: 2, t: 'Warm-up', d: 'Pace at the beat, slowing down on “28th” and “Thursday”', i: Sparkles, c: 'bg-sun-soft text-[#7A4E00]' },
    { m: 4, t: 'Answer-first opener', d: 'Write and say your first 10 seconds until the ask lands early', i: Target, c: 'bg-coral-soft text-coral-dark' },
    { m: 5, t: 'Rehearse with Eleanor', d: 'Direct, time-poor UK Programme Director. Interrupts twice.', i: Mic, c: 'bg-coral text-white' },
    { m: 2, t: 'Listen: British accents', d: 'RP, Northern and a Scottish number clip', i: Headphones, c: 'bg-iris-soft text-iris' },
    { m: 2, t: 'Takeaway & cheat-card', d: 'Your 3 phrases and your opening line, to read before you join', i: Check, c: 'bg-mint-soft text-mint' },
  ]
  return (
    <Stagger className="mx-auto max-w-4xl px-5 lg:px-10 pt-6 lg:pt-10">
      <Rise><Chip tone="coral"><CalendarClock size={12} /> Pre-meeting prep</Chip>
        <h1 className="display text-4xl sm:text-5xl font-semibold mt-3">Walk in ready. Fifteen minutes, built for the room.</h1></Rise>

      <AnimatePresence mode="wait">
        {phase === 'form' && (
          <motion.div key="f" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="mt-8">
            <Card className="p-6 sm:p-8">
              <div className="rounded-2xl bg-cream p-4 sm:p-5 text-lg sm:text-2xl display font-medium leading-snug">“<span className="text-coral-dark">{day}</span>, <span className="text-coral-dark">{kind.toLowerCase()}</span>, <span className="text-coral-dark">{w}</span>”</div>
              <div className="mt-6 space-y-5">
                {[['When', days, day, setDay], ['What kind of meeting', kinds, kind, setKind], ['Who is on the other side', who, w, setW]].map(([label, opts, val, set]) => (
                  <div key={label as string}><div className="text-sm font-bold mb-2">{label as string}</div>
                    <div className="flex flex-wrap gap-2">{(opts as string[]).map((o) => <button key={o} onClick={() => (set as (s: string) => void)(o)} className={cx('rounded-full px-4 h-10 text-sm font-semibold transition-colors', val === o ? 'bg-ink text-cream' : 'bg-sand text-ink-soft hover:bg-[#ECDFCB]')}>{o}</button>)}</div></div>))}
                <div><div className="text-sm font-bold mb-2">What do you need to land?</div>
                  <textarea value={topic} onChange={(e) => setTopic(e.target.value)} rows={2} aria-label="What you need to land" className="w-full rounded-2xl border-2 border-line bg-white p-4 outline-none focus:border-coral" />
                  <Radar topic={`${topic}\n${agenda}`} onAsk={(q) => go('rehearsal', { scenario: 's2', opener: q })} /></div>
                <div><div className="text-sm font-bold mb-2">Paste an agenda, if you have one</div>
                  <textarea value={agenda} onChange={(e) => setAgenda(e.target.value)} rows={3} placeholder="1. Cutover date&#10;2. Test environment&#10;3. Decision needed" aria-label="Meeting agenda" className="w-full rounded-2xl border-2 border-line bg-white p-4 outline-none focus:border-coral" /></div>
                <div className="flex items-center justify-between flex-wrap gap-3"><div className="flex items-center gap-2 text-sm font-semibold text-ink-soft"><span className="rounded-full bg-sand px-3 py-1.5">15 minutes</span> tailored to this room</div>
                  <Btn size="lg" onClick={() => setPhase('build')}><Sparkles size={17} /> Build my rehearsal</Btn></div>
              </div>
            </Card>
          </motion.div>)}
        {phase === 'build' && (
          <motion.div key="b" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-12 max-w-md mx-auto space-y-3">
            {lines.map((l, i) => <motion.div key={l} initial={{ opacity: 0, x: -14 }} animate={{ opacity: i <= n ? 1 : 0.25, x: 0 }} className="flex items-center gap-3 rounded-2xl bg-white border border-line px-4 py-3">
              {i < n ? <span className="h-6 w-6 rounded-full bg-mint text-white grid place-items-center"><Check size={14} strokeWidth={4} /></span> : <Loader2 size={22} className="text-coral animate-spin" />}<span className="font-medium">{l}</span></motion.div>)}
          </motion.div>)}
        {phase === 'plan' && (
          <motion.div key="p" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-8">
            <div className="rounded-[32px] bg-ink text-cream p-6 sm:p-8 relative overflow-hidden"><div className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-coral/40 blur-3xl" />
              <div className="relative flex items-center justify-between flex-wrap gap-3"><div><Chip tone="coral">{day} 10:00 · {kind}</Chip><h2 className="display text-3xl sm:text-4xl font-semibold mt-3">Your 15-minute rehearsal</h2><p className="text-cream/70 mt-1">With a {w}. Goal: “{topic}”.</p></div>
                <div className="display text-6xl font-semibold text-coral">15<span className="text-lg text-cream/60 font-sans ml-1">min</span></div></div>
            </div>
            <div className="mt-5 space-y-3 relative">
              {(planSteps ? planSteps.map((s, i) => ({ ...plan[i % plan.length], t: s.t, d: s.d, m: s.m })) : plan).map((p, i) => (
                <motion.div key={p.t} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.12 }} className="flex items-center gap-4 rounded-3xl bg-white border border-line shadow-soft p-4">
                  <div className={cx('h-12 w-12 rounded-2xl grid place-items-center shrink-0', p.c)}><p.i size={22} /></div>
                  <div className="flex-1 min-w-0"><div className="font-bold">{p.t}</div><div className="text-sm text-ink-soft">{p.d}</div></div>
                  <div className="text-sm font-bold text-ink-mute">{p.m} min</div></motion.div>))}
            </div>
            <div className="mt-6 flex gap-3 flex-wrap"><Btn size="lg" onClick={() => go('rehearsal', { scenario: 's1' })}>Start with the rehearsal <ArrowRight size={18} /></Btn><Btn size="lg" variant="white" onClick={() => go('session')}><Volume2 size={16} /> Run the full 15 min</Btn><Btn size="lg" variant="ghost" onClick={() => setPhase('form')}><RotateCcw size={16} /> Edit</Btn></div>
          </motion.div>)}
      </AnimatePresence>
    </Stagger>
  )
}

function Radar({ topic, onAsk }: { topic: string; onAsk: (q: string) => void }) {
  const claims = radar(topic)
  if (!topic.trim()) return null
  return (
    <div className="mt-4 rounded-2xl bg-cream p-4">
      <div className="text-xs font-bold uppercase tracking-[0.14em] text-ink-mute">Question radar</div>
      {!claims.length && <p className="mt-2 text-sm font-semibold text-mint" role="status">This update has a number, a date, and an owner. A hard question is less likely.</p>}
      <ul className="mt-2 space-y-3">
        {claims.map((c) => (
          <li key={c.issue} className="rounded-2xl bg-white border border-line p-3">
            <p className="text-sm text-ink-soft">{c.why}</p>
            <p className="mt-1 font-semibold">{c.question}</p>
            <button type="button" className="mt-2 text-sm font-bold text-coral-dark underline min-h-11" onClick={() => onAsk(c.question)}>Rehearse this question</button>
          </li>
        ))}
      </ul>
    </div>
  )
}
