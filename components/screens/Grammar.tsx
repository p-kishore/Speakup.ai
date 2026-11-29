'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, ChevronDown, Feather, RotateCcw, Sparkles, Volume2, X } from 'lucide-react'
import { useState } from 'react'
import { useNav } from '@/components/nav'
import { usePractice } from '@/components/practice'
import SubTabs from '@/components/SubTabs'
import { Btn, Card, Chip, Rise, Stagger, cx, toneBg } from '@/components/ui'
import { fixes, grammarPatterns, microDrill, type Fix } from '@/data/data2'
import { speak } from '@/lib/speech'

function Mark({ text, part, cls }: { text: string; part: string; cls: string }) {
  const i = text.indexOf(part)
  if (i < 0) return <>{text}</>
  return <>{text.slice(0, i)}<mark className={cx('rounded-md px-1 py-0.5', cls)}>{part}</mark>{text.slice(i + part.length)}</>
}

function FixCard({ f, open, onToggle, idx }: { f: Fix; open: boolean; onToggle: () => void; idx: number }) {
  const [voiceNote, setVoiceNote] = useState<string | null>(null)
  return (
    <motion.div layout initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }} className="rounded-3xl bg-white border border-line shadow-soft overflow-hidden">
      <button onClick={onToggle} className="w-full text-left p-5 flex items-start gap-3">
        <span className={cx('shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold', toneBg[f.tone])}>{f.cat}</span>
        <span className="flex-1 min-w-0 text-[15px] text-ink-soft leading-snug">“<Mark text={f.said} part={f.wrong} cls="bg-coral-soft text-coral-dark line-through decoration-2" />”</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} className="shrink-0 text-ink-mute mt-0.5"><ChevronDown size={18} /></motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>
            <div className="px-5 pb-5 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-2xl bg-coral-soft/60 p-4"><div className="text-[11px] font-bold uppercase tracking-wider text-coral-dark flex items-center gap-1"><X size={12} strokeWidth={3} /> You said</div><p className="mt-1.5 leading-snug">{f.said}</p></div>
                <div className="rounded-2xl bg-mint-soft p-4"><div className="text-[11px] font-bold uppercase tracking-wider text-mint flex items-center gap-1"><Check size={12} strokeWidth={3} /> Say instead</div><p className="mt-1.5 leading-snug font-semibold"><Mark text={f.instead} part={f.right} cls="bg-white/80 text-mint" /></p></div>
              </div>
              <div className="rounded-2xl bg-cream p-4"><div className="text-[11px] font-bold uppercase tracking-wider text-ink-mute">Why</div><p className="mt-1 text-sm text-ink-soft leading-relaxed">{f.why}</p></div>
              <div className="flex items-center justify-between flex-wrap gap-2 text-xs font-semibold text-ink-mute">
                <span>From: {f.from}</span>
                <div className="flex items-center gap-2">
                  {voiceNote && <span role="status">{voiceNote}</span>}
                  <button onClick={() => { if (!speak(f.instead)) setVoiceNote('No browser voice. Read it aloud.') }} className="flex items-center gap-1.5 rounded-full bg-sand px-3 h-11 text-ink hover:bg-[#ECDFCB]"><Volume2 size={14} /> Hear it</button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

function MicroDrill() {
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const done = i >= microDrill.length
  const q = microDrill[Math.min(i, microDrill.length - 1)]
  const choose = (k: number) => { if (pick !== null) return; setPick(k); if (k === q.a) setScore((s) => s + 1) }
  const next = () => { setPick(null); setI((x) => x + 1) }
  return (
    <div className="rounded-[32px] bg-ink text-cream p-6 sm:p-8 relative overflow-hidden grain">
      <motion.div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-iris/40 blur-3xl" animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 7, repeat: Infinity }} />
      <div className="relative flex items-center justify-between gap-3 flex-wrap">
        <Chip tone="iris"><Sparkles size={12} /> 90-second micro-drill</Chip>
        <div className="flex gap-1.5">{microDrill.map((_, k) => <motion.span key={k} animate={{ width: k === i ? 22 : 8, backgroundColor: k < i ? '#1FA67A' : k === i ? '#F4623A' : 'rgba(251,246,238,.25)' }} className="h-2 rounded-full" />)}</div>
      </div>
      <AnimatePresence mode="wait">
        {!done ? (
          <motion.div key={i} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.3 }} className="relative mt-5">
            <p className="display text-2xl sm:text-3xl leading-snug">{q.q}</p>
            <div className="mt-5 grid gap-2.5">
              {q.opts.map((o, k) => {
                const state = pick === null ? 'idle' : k === q.a ? 'right' : k === pick ? 'wrong' : 'dim'
                return (
                  <motion.button key={o} whileTap={{ scale: 0.98 }} onClick={() => choose(k)} animate={state === 'wrong' ? { x: [0, -8, 8, -5, 5, 0] } : {}} transition={{ duration: 0.4 }}
                    className={cx('text-left rounded-2xl px-4 py-3.5 font-semibold border-2 transition-colors flex items-center justify-between gap-3',
                      state === 'idle' && 'border-white/15 bg-white/5 hover:bg-white/10', state === 'right' && 'border-mint bg-mint/20', state === 'wrong' && 'border-coral bg-coral/20', state === 'dim' && 'border-white/10 opacity-50')}>
                    <span>{o}</span>{state === 'right' && <Check size={18} className="text-mint shrink-0" strokeWidth={3} />}{state === 'wrong' && <X size={18} className="text-coral shrink-0" strokeWidth={3} />}
                  </motion.button>)
              })}
            </div>
            <AnimatePresence>{pick !== null && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 flex items-end justify-between gap-3 flex-wrap">
                <p className="text-sm text-cream/75 max-w-md">{q.why}</p>
                <Btn size="sm" onClick={next}>{i === microDrill.length - 1 ? 'Finish' : 'Next'} <ArrowRight size={14} /></Btn>
              </motion.div>)}</AnimatePresence>
          </motion.div>
        ) : (
          <motion.div key="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative mt-5 text-center py-4">
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.1 }} className="mx-auto h-16 w-16 rounded-full bg-mint grid place-items-center"><Check size={30} strokeWidth={3} /></motion.div>
            <p className="display text-3xl mt-4">{score} of {microDrill.length}</p>
            <p className="text-cream/70 mt-1">Articles still trip you up. Tomorrow’s drill leans there.</p>
            <Btn size="sm" variant="soft" className="mt-5" onClick={() => { setI(0); setScore(0); setPick(null) }}><RotateCcw size={14} /> Try again</Btn>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function Grammar() {
  const { go } = useNav()
  const { state, setGrammarEnabled } = usePractice()
  const bank = state.profile.grammarEnabled ? [...state.userFixes, ...(state.sample ? fixes : [])] : []
  const [open, setOpen] = useState<string | null>(bank[0]?.id || null)
  const [cat, setCat] = useState('All')
  const cats = ['All', ...Array.from(new Set(bank.map((f) => f.cat)))]
  const list = bank.filter((f) => cat === 'All' || f.cat === cat)
  const max = Math.max(...grammarPatterns.map((p) => p.n))
  return (
    <Stagger className="mx-auto max-w-5xl px-5 lg:px-10 pt-6 lg:pt-10">
      <Rise><SubTabs group="learn" /></Rise>
      <Rise><Chip tone="mint"><Feather size={12} /> Grammar coach · a gentle layer</Chip>
        <h1 className="display text-4xl sm:text-5xl font-semibold mt-3 leading-[1.05]">Small fixes, taken from <span className="italic text-coral">your own</span> words.</h1>
        <p className="text-ink-soft text-lg mt-2 max-w-2xl">Not a grammar course. After each drill we pick the few things that would trip up a listener in London, Chicago or Berlin, and show you a better way to say them.</p></Rise>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-5 items-start">
        <div>
          <Rise className="flex items-center justify-between gap-3 flex-wrap"><h2 className="font-bold text-lg">This week’s fixes <span className="text-ink-mute font-semibold">· {bank.length}</span></h2>
            <button onClick={() => setGrammarEnabled(!state.profile.grammarEnabled)} className="text-xs font-bold text-ink-soft underline">{state.profile.grammarEnabled ? 'Pause grammar notes' : 'Turn grammar notes on'}</button></Rise>
          <Rise className="mt-3 -mx-5 px-5 overflow-x-auto no-scrollbar"><div className="flex gap-2 w-max">
            {cats.map((c) => <button key={c} onClick={() => setCat(c)} className={cx('relative rounded-full px-3.5 h-9 text-sm font-semibold whitespace-nowrap', cat === c ? 'text-cream' : 'bg-white border border-line text-ink-soft')}>
              {cat === c && <motion.span layoutId="g-cat" className="absolute inset-0 rounded-full bg-ink" />}<span className="relative">{c}</span></button>)}
          </div></Rise>
          <motion.div layout className="mt-4 space-y-3">
            {list.length === 0 && <div className="rounded-3xl border border-dashed border-line p-8 text-center"><p className="font-semibold">{state.profile.grammarEnabled ? 'No fixes yet.' : 'Grammar notes are paused.'}</p><p className="text-sm text-ink-soft mt-1">Finish a drill and we’ll only surface a phrase that would trip a listener abroad.</p></div>}
            {list.map((f, i) => <FixCard key={f.id} f={f} idx={i} open={open === f.id} onToggle={() => setOpen(open === f.id ? null : f.id)} />)}
          </motion.div>
        </div>
        <div className="space-y-5 lg:sticky lg:top-8">
          <Rise><MicroDrill /></Rise>
          <Rise><Card className="p-6">
            <h3 className="font-bold">Your patterns, last 4 weeks</h3>
            <p className="text-sm text-ink-soft mt-0.5">Counted from 23 drill transcripts.</p>
            <div className="mt-4 space-y-3">{grammarPatterns.map((p, i) => (
              <div key={p.cat}><div className="flex justify-between text-sm font-semibold mb-1"><span>{p.cat}</span><span className={cx(p.trend < 0 ? 'text-mint' : 'text-ink-mute')}>{p.n} {p.trend < 0 ? `↓${-p.trend}` : '·'}</span></div>
                <div className="h-2 rounded-full bg-sand overflow-hidden"><motion.div className="h-full rounded-full bg-iris" initial={{ width: 0 }} animate={{ width: `${(p.n / max) * 100}%` }} transition={{ delay: 0.3 + i * 0.08, duration: 0.9, ease: [0.16, 1, 0.3, 1] }} /></div></div>))}</div>
            <div className="mt-5 rounded-2xl bg-cream p-3.5 text-sm text-ink-soft">Grammar notes show after drills only when they would affect clarity. You can turn them off in settings.</div>
          </Card></Rise>
          <Rise><Btn variant="white" className="w-full" onClick={() => go('senior')}>Next: make a sentence sound senior <ArrowRight size={15} /></Btn></Rise>
        </div>
      </div>
    </Stagger>
  )
}
