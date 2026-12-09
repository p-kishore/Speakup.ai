'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, Mic, RotateCcw, Shuffle, Square, Timer, Zap } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useNav } from '@/components/nav'
import { usePractice } from '@/components/practice'
import { transcribeTake, useRecorder } from '@/components/useRecorder'
import SubTabs from '@/components/SubTabs'
import { Btn, Card, Chip, CountUp, Ring, Rise, Stagger, Waveform, cx, toneHex } from '@/components/ui'
import { requestScore } from '@/lib/client-score'
import { elevatorPrompts, elevatorResult as R } from '@/data/data2'
import type { ScoreResult } from '@/lib/types'

const LIVE = ['We can still hit the 28th', 'if finance approves one extra test environment.', 'That protects the £2m saving in Q1,', 'and the only decision I need is by Thursday.']

export default function Elevator() {
  const { go } = useNav()
  const { completeSession } = usePractice()
  const rec = useRecorder()
  const [pi, setPi] = useState(0)
  const p = elevatorPrompts[pi]
  const [phase, setPhase] = useState<'ready' | 'rec' | 'done'>('ready')
  const [left, setLeft] = useState(30)
  const [score, setScore] = useState<ScoreResult | null>(null)
  const [practise, setPractise] = useState('')
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem('speakup.practise') || ''
      if (saved) { setPractise(saved); sessionStorage.removeItem('speakup.practise') }
    } catch { /* private mode */ }
  }, [])
  const lock = useRef(false)
  useEffect(() => {
    if (phase !== 'rec') return
    setLeft(30)
    const t = setInterval(() => setLeft((x) => { if (x <= 1) { clearInterval(t); void finish(); return 0 } return x - 1 }), 1000)
    return () => clearInterval(t)
    // finish reads the recorder through refs and a lock, so the interval can close over it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])
  async function begin() {
    setScore(null)
    lock.current = false
    const ok = await rec.start()
    if (!ok) return
    setPhase('rec')
  }
  async function finish() {
    if (lock.current) return
    lock.current = true
    try {
      const take = rec.phase === 'recording' ? await rec.stop() : null
      const text = take ? ((await transcribeTake(take)).text || take.transcript || '').trim() : ''
      if (text) {
        const next = await requestScore({ text, durationSec: Math.max(8, 30 - left), framework: 'bluf' })
        setScore(next)
        completeSession({ kind: 'elevator', minutes: 1, transcript: text, framework: 'bluf', score: next, prompt: p.ask })
      } else setScore(null)
    } catch {
      setScore(null)
    } finally {
      setPhase('done')
    }
  }
  const elapsed = 30 - left
  const lines = (rec.live ? rec.live.split(/(?<=\.)\s+/) : LIVE).slice(0, Math.min(4, Math.floor(elapsed / 2) + 1))
  const shown = score ? { secs: Math.max(1, Math.round(score.durationSec || 30 - left)), words: score.wordCount, answerAt: score.askAtSec ?? 5, fillers: score.fillerCount, pace: score.pace, note: score.takeaway } : { secs: R.secs, words: R.words, answerAt: R.answerAt, fillers: R.fillers, pace: 152, note: '“Why it matters” ran 13 seconds. Cut it to one number and you’ll have time to pause before the ask.' }
  return (
    <Stagger className="mx-auto max-w-4xl px-5 lg:px-10 pt-6 lg:pt-10">
      <Rise><SubTabs group="practice" /></Rise>
      <Rise><Chip tone="sun"><Zap size={12} /> 30-second explain</Chip>
        <h1 className="display text-4xl sm:text-5xl font-semibold mt-3 leading-[1.05]">Say it in <span className="italic text-coral">thirty seconds.</span></h1>
        <p className="text-ink-soft text-lg mt-2 max-w-2xl">Senior people give you half a minute. Headline, why it matters, the ask. We time each beat.</p></Rise>

      <Rise className="mt-6"><Card className="p-5 sm:p-6 bg-sun-soft border-sun/30">
        <div className="flex items-start justify-between gap-3"><div className="min-w-0"><div className="text-xs font-bold uppercase tracking-wider text-[#7A4E00]">Your listener</div><div className="display text-2xl font-semibold mt-1">{p.who}</div><p className="text-ink-soft mt-1">{practise || p.ask}</p></div>
          {phase === 'ready' && <button onClick={() => setPi((pi + 1) % elevatorPrompts.length)} className="shrink-0 h-10 w-10 rounded-full bg-white grid place-items-center border border-line" aria-label="Shuffle prompt"><Shuffle size={16} /></button>}</div>
        <div className="mt-4 flex gap-2 flex-wrap">{R.beats.map((b) => <span key={b.k} className="rounded-full bg-white px-3 py-1 text-xs font-bold" style={{ color: toneHex[b.tone] }}>{b.k}</span>)}</div>
      </Card></Rise>

      <AnimatePresence mode="wait">
        {phase !== 'done' ? (
          <motion.div key="rec" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -12 }} className="mt-8 flex flex-col items-center">
            <div className="relative">
              <Ring value={(left / 30) * 100} size={220} stroke={14} color={left <= 5 ? '#F4623A' : '#FFB938'}>
                <div className="text-center"><div className="display text-7xl font-semibold tabular-nums leading-none">{left}</div><div className="text-xs font-bold text-ink-mute uppercase tracking-wider mt-1">seconds</div></div>
              </Ring>
              {phase === 'rec' && <span className="absolute inset-0 rounded-full animate-ping2 border-2 border-coral" />}
            </div>
            <div className="w-full max-w-md mt-6 h-16">{phase === 'rec' && <Waveform bars={40} height={56} color="#F4623A" levels={rec.levels} />}</div>
            <div className="w-full max-w-md min-h-[84px] text-center text-ink-soft">{phase === 'rec' && lines.map((l) => <motion.span key={l} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="inline">{l} </motion.span>)}</div>
            {phase === 'ready'
              ? <Btn size="lg" onClick={() => void begin()}><Mic size={18} /> Start the clock</Btn>
              : <Btn size="lg" variant="dark" onClick={() => void finish()}><Square size={16} fill="currentColor" /> Done</Btn>}
            <p className="text-xs text-ink-mute mt-3">{rec.error || 'The clock is real. If we catch your words, the score is yours. Otherwise you see a worked example.'}</p>
          </motion.div>
        ) : (
          <motion.div key="done" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mt-6">
            <div className="rounded-[32px] bg-ink text-cream p-6 sm:p-8 relative overflow-hidden grain">
              <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-sun/30 blur-3xl" />
              <div className="relative flex items-center justify-between gap-3 flex-wrap"><Chip tone="mint"><Check size={12} strokeWidth={3} /> Landed in {shown.secs} s</Chip><span className="text-sm text-cream/60 flex items-center gap-1.5"><Timer size={14} /> Target 30 s</span></div>
              <h2 className="relative display text-3xl sm:text-4xl font-semibold mt-4 leading-tight">Headline at <span className="text-sun">{shown.answerAt} seconds.</span> {score ? 'Scored from your words.' : 'A worked example, until we hear you.'}</h2>
              <div className="relative mt-6">
                <div className="flex h-12 rounded-2xl overflow-hidden bg-white/10">
                  {R.beats.map((b, i) => <motion.div key={b.k} initial={{ width: 0 }} animate={{ width: `${((b.to - b.from) / 30) * 100}%` }} transition={{ delay: 0.2 + i * 0.25, duration: 0.6, ease: [0.16, 1, 0.3, 1] }} className="h-full grid place-items-center text-xs font-bold text-white whitespace-nowrap overflow-hidden" style={{ background: toneHex[b.tone] }}>{b.k}</motion.div>)}
                </div>
                <div className="flex justify-between text-[11px] font-semibold text-cream/50 mt-1.5"><span>0 s</span><span>15 s</span><span>30 s</span></div>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[{ l: 'Time to headline', v: shown.answerAt, u: 's' }, { l: 'Words', v: shown.words, u: '' }, { l: 'Fillers', v: shown.fillers, u: '' }, { l: 'Pace', v: shown.pace, u: 'wpm' }].map((s, i) => (
                <Card key={s.l} className="p-4"><div className="text-[11px] font-bold uppercase tracking-wider text-ink-mute">{s.l}</div><div className="display text-3xl font-semibold mt-1"><CountUp to={s.v} delay={0.2 + i * 0.1} /><span className="text-sm font-sans text-ink-mute ml-1">{s.u}</span></div></Card>))}
            </div>
            <Card className="mt-4 p-5"><div className="font-bold">One thing for next time</div><p className="text-ink-soft mt-1">{shown.note}</p></Card>
            <div className="mt-5 flex gap-3 flex-wrap">
              <Btn size="lg" onClick={() => { setPi((pi + 1) % elevatorPrompts.length); setScore(null); setPhase('ready') }}>Next listener <ArrowRight size={16} /></Btn>
              <Btn size="lg" variant="white" onClick={() => { setScore(null); setPhase('ready') }}><RotateCcw size={16} /> Retry</Btn>
              <Btn size="lg" variant="ghost" onClick={() => go('compare')}>See before vs after</Btn>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className={cx('h-6')} />
    </Stagger>
  )
}
