'use client'

import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, Play, X } from 'lucide-react'
import { useNav } from '@/components/nav'
import { usePractice } from '@/components/practice'
import SubTabs from '@/components/SubTabs'
import { Btn, Card, Chip, Reveal, Rise, Ring, Stagger, cx, toneBg, toneHex } from '@/components/ui'
import { frameworks, techniques } from '@/data/data'

export function Frameworks() {
  const { go } = useNav()
  const { state } = usePractice()
  return (
    <Stagger className="mx-auto max-w-6xl px-5 lg:px-10 pt-6 lg:pt-10">
      <Rise><SubTabs group="learn" /></Rise>
      <Rise><Chip tone="coral">Frameworks & techniques</Chip>
        <h1 className="display text-4xl sm:text-5xl font-semibold mt-3">Structure is a skill. Here are the eight that matter.</h1>
        <p className="text-ink-soft text-lg mt-2 max-w-2xl">Each framework is a short lesson plus a drill that forces you to use it.</p></Rise>
      <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {frameworks.map((f, i) => (
          <Rise key={f.id}><motion.button whileHover={{ y: -6 }} whileTap={{ scale: 0.98 }} onClick={() => go('framework', { framework: f.id })} className="text-left w-full h-full">
            <Card className="p-5 h-full hover:shadow-pop transition-shadow">
              <div className="flex items-start justify-between"><div className={cx('h-11 w-11 rounded-2xl grid place-items-center font-display font-bold text-lg', toneBg[f.tone])}>{i + 1}</div>
                <Ring value={state.frameworkMastery[f.id] ?? f.mastery} size={46} stroke={5} color={toneHex[f.tone]} delay={0.2 + i * 0.05}><span className="text-[11px] font-bold">{state.frameworkMastery[f.id] ?? f.mastery}</span></Ring></div>
              <h3 className="display text-xl font-semibold mt-4 leading-tight">{f.name}</h3>
              <p className="text-xs font-semibold text-ink-mute mt-1">{f.short}</p>
              <p className="text-sm text-ink-soft mt-3">{f.use}</p>
              <div className="mt-4 text-xs font-bold text-ink-mute">{f.time} lesson + drill</div>
            </Card></motion.button></Rise>
        ))}
      </div>
      <Reveal className="mt-12"><h2 className="display text-3xl font-semibold">Delivery techniques</h2></Reveal>
      <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-3">{techniques.map((t, i) => (
        <Reveal key={t.name} delay={i * 0.05}><div className="rounded-3xl bg-white border border-line p-5 h-full"><div className={cx('inline-block rounded-full px-3 py-1 text-xs font-bold', toneBg[t.tone])}>Technique</div><h3 className="font-bold mt-3">{t.name}</h3><p className="text-sm text-ink-soft mt-1">{t.blurb}</p></div></Reveal>))}</div>
    </Stagger>
  )
}

export function FrameworkDetail() {
  const { go, params } = useNav()
  const idx = Math.max(0, frameworks.findIndex((f) => f.id === params.framework))
  const f = frameworks[idx]
  const next = frameworks[(idx + 1) % frameworks.length]
  const hex = toneHex[f.tone]
  return (
    <div className="mx-auto max-w-5xl px-5 lg:px-10 pt-6 lg:pt-10">
      <button onClick={() => go('frameworks')} className="flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink"><ArrowLeft size={16} /> All frameworks</button>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-4 rounded-[36px] p-7 sm:p-10 text-white relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${hex}, #2A1F3D 130%)` }}>
        <motion.div className="absolute -right-10 -top-10 h-56 w-56 rounded-full bg-white/15" animate={{ scale: [1, 1.12, 1] }} transition={{ repeat: Infinity, duration: 6 }} />
        <div className="relative"><Chip tone="sand">Framework {idx + 1} of 8 · {f.time}</Chip>
          <h1 className="display text-4xl sm:text-6xl font-semibold mt-4">{f.name}</h1>
          <p className="text-white/85 text-lg sm:text-xl mt-2">{f.short}</p><p className="mt-4 text-white/80 max-w-xl"><b className="text-white">Use it for:</b> {f.use}.</p></div>
      </motion.div>

      <Reveal className="mt-10"><h2 className="display text-3xl font-semibold">The structure</h2></Reveal>
      <div className="mt-5 relative">
        <div className="absolute left-[27px] top-6 bottom-6 w-0.5 bg-line" />
        <div className="space-y-4">{f.steps.map((s, i) => (
          <Reveal key={s.k} delay={i * 0.08}><div className="flex gap-5 items-start relative">
            <motion.div initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ type: 'spring', delay: i * 0.1 }} className="h-14 w-14 shrink-0 rounded-2xl text-white grid place-items-center font-display text-xl font-bold z-10" style={{ background: hex }}>{i + 1}</motion.div>
            <div className="flex-1 rounded-3xl bg-white border border-line p-5 shadow-soft"><div className="font-bold text-lg">{s.k}</div><p className="text-ink-soft mt-0.5">{s.t}</p></div></div></Reveal>))}</div>
      </div>

      <Reveal className="mt-10"><h2 className="display text-3xl font-semibold">Before and after</h2></Reveal>
      <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        <Reveal><div className="rounded-3xl bg-coral-soft p-6 h-full"><div className="flex items-center gap-2 font-bold text-coral-dark"><X size={18} strokeWidth={3} /> Without it</div><p className="mt-3 text-lg leading-relaxed text-ink/80">“{f.weak}”</p></div></Reveal>
        <Reveal delay={0.1}><div className="rounded-3xl bg-mint-soft p-6 h-full"><div className="flex items-center gap-2 font-bold text-mint"><Check size={18} strokeWidth={3} /> With it</div><p className="mt-3 text-lg leading-relaxed">“{f.strong}”</p></div></Reveal>
      </div>

      <Reveal className="mt-10"><h2 className="display text-3xl font-semibold">Phrases to steal</h2><div className="mt-4 flex flex-wrap gap-2">{f.phrases.map((p) => <span key={p} className="rounded-full bg-white border border-line shadow-soft px-4 py-2 font-semibold">{p}</span>)}</div></Reveal>

      <Reveal className="mt-10"><div className="rounded-[32px] bg-ink text-cream p-7 sm:p-9 relative overflow-hidden"><div className="absolute -right-10 -bottom-12 h-48 w-48 rounded-full bg-coral/40 blur-3xl" />
        <Chip tone="coral">The drill</Chip><p className="display text-2xl sm:text-3xl mt-3 leading-snug max-w-2xl relative">{f.drill}</p>
        <div className="mt-6 flex gap-3 flex-wrap relative"><Btn size="lg" onClick={() => go('session')}><Play size={16} fill="currentColor" /> Start the drill</Btn><Btn size="lg" variant="soft" onClick={() => go('framework', { framework: next.id })}>Next: {next.name} <ArrowRight size={16} /></Btn></div></div></Reveal>
      <div className="h-6" />
    </div>
  )
}
