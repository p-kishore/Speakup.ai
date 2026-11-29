'use client'

import { motion } from 'framer-motion'
import { ArrowRight, Check, Minus } from 'lucide-react'
import { useNav } from '@/components/nav'
import SubTabs from '@/components/SubTabs'
import { Btn, Card, Chip, CountUp, Reveal, Rise, Stagger } from '@/components/ui'

export default function Weekly() {
  const { go } = useNav()
  return (
    <Stagger className="mx-auto max-w-3xl px-5 lg:px-10 pt-6 lg:pt-10">
      <Rise><SubTabs group="progress" /></Rise>
      <Rise><div className="text-sm font-semibold text-ink-mute">Weekly report · 9–15 November</div>
        <h1 className="display text-4xl sm:text-6xl font-semibold mt-2 leading-[1.05]">Your filler rate dropped from <span className="text-coral">9</span> to <span className="text-coral">5</span> per minute.</h1>
        <p className="text-lg text-ink-soft mt-4">Your structure score is still flat. Focus on <b className="text-ink">answer-first</b> this week.</p></Rise>

      <Rise className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[{ l: 'Fillers /min', a: 9.1, b: 4.9, d: 1, c: 'text-mint', t: '−46%' }, { l: 'Pace WPM', a: 168, b: 141, d: 0, c: 'text-mint', t: 'In band' }, { l: 'Listening', a: 64, b: 78, d: 0, c: 'text-mint', t: '+14 pts' }].map((s, i) => (
          <Card key={s.l} className="p-5"><div className="text-xs font-bold text-ink-mute uppercase tracking-wider">{s.l}</div>
            <div className="flex items-baseline gap-2 mt-2"><span className="text-ink-mute line-through text-lg">{s.a}</span><ArrowRight size={14} className="text-ink-mute" /><span className="display text-4xl font-semibold"><CountUp to={s.b} decimals={s.d} delay={0.2 + i * 0.12} /></span></div>
            <div className={`text-sm font-bold mt-1 ${s.c}`}>{s.t}</div></Card>))}
      </Rise>

      <Reveal className="mt-8"><Card className="p-6 sm:p-8">
        <h3 className="display text-2xl font-semibold">What changed</h3>
        <ul className="mt-4 space-y-4">
          {[[Check, 'mint', 'Pauses before numbers', 'You paused before “28th” and “Thursday” in 5 of 6 drills.'], [Check, 'mint', 'Fewer “um” openers', 'Your first sentence started with a filler in 2 of 8 takes, down from 7 of 8.'], [Minus, 'sun', 'Structure is flat at 58', 'Your ask is landing after 40 seconds on average. That is the lever.']].map(([Ic, t, h, d], i) => {
            const I = Ic as typeof Check
            return <motion.li key={i} initial={{ opacity: 0, x: -16 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.12 }} className="flex gap-4"><div className={`h-9 w-9 shrink-0 rounded-xl grid place-items-center ${t === 'mint' ? 'bg-mint-soft text-mint' : 'bg-sun-soft text-[#9A6400]'}`}><I size={18} strokeWidth={3} /></div><div><div className="font-bold">{h as string}</div><div className="text-ink-soft">{d as string}</div></div></motion.li>
          })}
        </ul>
      </Card></Reveal>

      <Reveal className="mt-5"><div className="rounded-[32px] bg-ink text-cream p-7 sm:p-9 relative overflow-hidden">
        <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-coral/40 blur-3xl" />
        <Chip tone="coral">Your focus this week</Chip>
        <p className="display text-3xl mt-3 leading-snug relative">Say the decision you need before the story.</p>
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm relative">{['Mon–Tue: Answer first drills', 'Wed: Problem · Impact · Ask', 'Thu: Steering committee prep'].map((t) => <div key={t} className="rounded-2xl bg-white/10 p-3 font-semibold">{t}</div>)}</div>
        <div className="mt-6 flex gap-3 flex-wrap relative"><Btn onClick={() => go('session')}>Start today’s session</Btn><Btn variant="soft" onClick={() => go('prep')}>Prep for Thursday</Btn></div>
      </div></Reveal>
      <p className="text-center text-xs text-ink-mute mt-8">Demo data. Weekly numbers combine high-reliability signals (pace, fillers, pauses) with medium ones (structure, clarity).</p>
    </Stagger>
  )
}
