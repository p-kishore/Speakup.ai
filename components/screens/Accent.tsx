'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { Check, Eye, Headphones, Pause, Play, Shuffle, TrendingUp, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { usePractice } from '@/components/practice'
import { Btn, Card, Chip, CodePill, Meter, Rise, Ring, Stagger, Waveform, cx, CountUp } from '@/components/ui'
import { accents as accentSeed } from '@/data/data'
import { ReadbackPanel } from '@/components/ReadbackPanel'
import { speak, stopSpeak } from '@/lib/speech'

type QType = 'dictation' | 'keypoint' | 'action' | 'number'
const qtypes: { id: QType; label: string; hint: string }[] = [
  { id: 'dictation', label: 'Dictation', hint: 'Type exactly what you hear' },
  { id: 'keypoint', label: 'Key point', hint: 'Summarise the main message' },
  { id: 'action', label: 'What action?', hint: 'Who has to do what, by when' },
  { id: 'number', label: 'Spot the number', hint: 'Dates, figures and names' },
]
const content: Record<QType, { clip: string; q?: string; opts?: string[]; ans?: number; why?: string }> = {
  dictation: { clip: 'Could we move the review to Wednesday at half past two?' },
  keypoint: { clip: 'The vendor is two weeks behind, so unless we reduce scope, the launch will slip to December.', q: 'What is the main message?', opts: ['Launch will slip unless scope is reduced', 'The vendor is ahead of schedule', 'Scope will be increased in December'], ans: 0, why: 'The condition (“unless we reduce scope”) is the part people miss.' },
  action: { clip: 'Asha, please send the revised plan to Marcus before the call tomorrow, and copy finance.', q: 'What action was requested?', opts: ['Send the plan to Marcus, copy finance, before tomorrow’s call', 'Call Marcus tomorrow', 'Ask finance to revise the plan'], ans: 0, why: 'Three details: who (Marcus), what (revised plan, copy finance), when (before the call).' },
  number: { clip: 'The invoice is for thirteen thousand, and payment is due on the thirtieth.', q: 'What amount and due date?', opts: ['£13,000 · 30th', '£30,000 · 13th', '£13,000 · 13th', '£30,000 · 30th'], ans: 0, why: 'Thir-TEEN has the stress at the end; THIR-ty has it at the start.' },
}

function Quiz({ type, onAnswer }: { type: QType; onAnswer?: (correct: boolean) => void }) {
  const c = content[type]
  const [pick, setPick] = useState<number | null>(null)
  const [txt, setTxt] = useState('')
  const [checked, setChecked] = useState(false)
  useEffect(() => { setPick(null); setTxt(''); setChecked(false) }, [type])
  if (type === 'dictation') {
    const target = c.clip.replace(/[?.,]/g, '').toLowerCase().split(' ')
    const got = txt.replace(/[?.,]/g, '').toLowerCase().split(/\s+/).filter(Boolean)
    const hits = target.filter((w, i) => got[i] === w).length
    return (
      <div>
        <textarea value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="Type what you hear…" rows={3} className="w-full rounded-2xl border-2 border-line bg-white p-4 text-lg outline-none focus:border-iris" />
        <div className="mt-3 flex gap-2"><Btn variant="dark" size="sm" onClick={() => { if (!txt) setTxt('Could we move the review to Wednesday at half past two'); setChecked(true) }}>Check</Btn>{!txt && <Btn variant="ghost" size="sm" onClick={() => setTxt('Could we move the review to Wednesday at half past two')}>Fill sample answer</Btn>}</div>
        {checked && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 rounded-2xl bg-white border border-line p-4">
            <div className="flex flex-wrap gap-1.5">{target.map((w, i) => <motion.span key={i} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }} className={cx('rounded-lg px-2 py-1 font-semibold', got[i] === w ? 'bg-mint-soft text-mint' : 'bg-coral-soft text-coral-dark')}>{w}</motion.span>)}</div>
            <div className="mt-3 text-sm text-ink-soft"><b className="text-ink">{Math.round((hits / target.length) * 100)}%</b> of words matched. Timing words like “half past two” are worth replaying.</div>
          </motion.div>)}
      </div>
    )
  }
  return (
    <div>
      <div className="font-bold text-lg mb-3">{c.q}</div>
      <div className="grid gap-2.5">{c.opts!.map((o, i) => {
        const st = pick === null ? 'idle' : i === c.ans ? 'right' : i === pick ? 'wrong' : 'dim'
        return <motion.button key={o} whileTap={{ scale: 0.98 }} animate={st === 'wrong' ? { x: [0, -8, 8, -5, 5, 0] } : {}} disabled={pick !== null} onClick={() => { setPick(i); onAnswer?.(i === c.ans!) }}
          className={cx('rounded-2xl border-2 px-5 py-3.5 text-left font-semibold flex items-center justify-between transition-colors', st === 'idle' && 'bg-white border-line hover:border-iris', st === 'right' && 'bg-mint-soft border-mint', st === 'wrong' && 'bg-coral-soft border-coral', st === 'dim' && 'bg-white border-line opacity-50')}>{o}{st === 'right' && <Check className="text-mint" strokeWidth={3} />}{st === 'wrong' && <X className="text-coral" strokeWidth={3} />}</motion.button>
      })}</div>
      {pick !== null && <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 rounded-2xl bg-white border border-line p-4 text-sm text-ink-soft"><b className="text-ink">{pick === c.ans ? 'Correct. ' : 'Not quite. '}</b>{c.why}</motion.div>}
    </div>
  )
}

export default function Accent() {
  const { state, recordListen } = usePractice()
  const accents = accentSeed.map((a) => ({ ...a, acc: state.listening[a.id]?.attempts ? state.listening[a.id].acc : (state.sample ? a.acc : 0) }))
  const [sel, setSel] = useState('mix')
  const [type, setType] = useState<QType>('number')
  const [speed, setSpeed] = useState(1)
  const [playing, setPlaying] = useState(false)
  const [heard, setHeard] = useState(false)
  const [reveal, setReveal] = useState(false)
  const a = accents.find((x) => x.id === sel)
  const sorted = [...accents].sort((x, y) => x.acc - y.acc)
  useEffect(() => { setReveal(false); setPlaying(false); setHeard(false); stopSpeak() }, [type, sel])
  useEffect(() => { if (!playing) return; const t = setTimeout(() => setPlaying(false), 3800 / speed); return () => clearTimeout(t) }, [playing, speed])
  useEffect(() => () => stopSpeak(), [])
  const play = () => { if (playing) { stopSpeak(); setPlaying(false) } else { setHeard(true); speak(content[type].clip, { rate: speed, lang: sel === 'us' ? 'en-US' : sel === 'au' ? 'en-AU' : sel === 'in' ? 'en-IN' : 'en-GB' }); setPlaying(true) } }
  return (
    <Stagger className="mx-auto max-w-6xl px-5 lg:px-10 pt-6 lg:pt-10">
      <Rise><Chip tone="iris"><Headphones size={12} /> Accent trainer</Chip>
        <h1 className="display text-4xl sm:text-5xl font-semibold mt-3">Train your ear on the voices in your calendar.</h1>
        <p className="text-ink-soft text-lg mt-2 max-w-2xl">Synthetic voices for scale, plus a small set of licensed real recordings. We serve more of what you miss.</p></Rise>

      <Rise className="mt-6"><div className="rounded-[28px] bg-iris text-white p-5 sm:p-6 flex flex-wrap items-center gap-5">
        <div className="h-12 w-12 rounded-2xl bg-white/15 grid place-items-center"><TrendingUp /></div>
        <div className="flex-1 min-w-[220px]"><div className="font-bold text-lg">Adaptive mix this week</div><div className="text-white text-sm">40% Scottish, 30% Singaporean, 20% Irish, 10% your strongest. Chosen from your misses.</div></div>
        <Btn variant="white" onClick={() => setSel('mix')}><Shuffle size={16} /> Use adaptive mix</Btn></div></Rise>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-5 items-start">
        <Rise>
          <Card className="p-5">
            <div className="flex items-center justify-between mb-3"><h2 className="font-bold">Pick an accent</h2><span className="text-xs text-ink-mute font-semibold">Listening accuracy</span></div>
            <div className="grid grid-cols-2 gap-2.5">
              {accents.map((x, i) => { const on = sel === x.id; return (
                <motion.button key={x.id} whileTap={{ scale: 0.97 }} onClick={() => setSel(x.id)} className={cx('relative text-left rounded-2xl border-2 p-3 transition-colors', on ? 'border-iris bg-iris-soft' : 'border-line bg-white hover:border-ink/20')}>
                  <div className="flex items-center justify-between"><CodePill code={x.code} />{x.acc < 66 && <span className="text-[10px] font-bold text-coral-dark bg-coral-soft rounded-full px-2 py-0.5">Weak spot</span>}</div>
                  <div className="font-semibold mt-2 leading-tight">{x.name}</div><div className="text-xs text-ink-mute">{x.region}</div>
                  <div className="mt-2 flex items-center gap-2"><div className="flex-1"><Meter value={x.acc} color={x.acc < 66 ? '#F4623A' : '#5B4BF0'} delay={i * 0.05} h={5} /></div><span className="text-xs font-bold tabular-nums">{x.acc}%</span></div>
                </motion.button>) })}
            </div>
          </Card>
        </Rise>

        <Rise>
          <Card className="p-5 sm:p-6">
            <div className="flex items-center justify-between flex-wrap gap-2"><div className="flex items-center gap-2 flex-wrap"><Chip tone="iris">{a ? a.name : 'Adaptive mix'}</Chip><Chip tone="sand">{a ? a.region : 'Scottish · Singaporean · Irish'}</Chip></div>
              {a && <div className="flex items-center gap-2"><Ring value={a.acc} size={44} stroke={5} color="#5B4BF0"><span className="text-[11px] font-bold">{a.acc}</span></Ring></div>}</div>

            <div className="mt-4 -mx-1 flex gap-2 overflow-x-auto no-scrollbar pb-1 px-1">
              {qtypes.map((q) => <button key={q.id} onClick={() => setType(q.id)} className={cx('relative rounded-full px-4 h-10 text-sm font-semibold whitespace-nowrap', type === q.id ? 'text-white' : 'bg-sand text-ink-soft')}>{type === q.id && <motion.span layoutId="qtype" className="absolute inset-0 rounded-full bg-iris" />}<span className="relative">{q.label}</span></button>)}
            </div>
            <div className="text-sm text-ink-soft mt-2">{qtypes.find((q) => q.id === type)!.hint}</div>

            <div className="mt-4 rounded-3xl bg-ink text-cream p-5">
              <div className="flex items-center gap-4">
                <motion.button whileTap={{ scale: 0.9 }} onClick={play} aria-label={playing ? 'Pause clip' : 'Play clip'} className="h-14 w-14 shrink-0 rounded-full bg-iris text-white grid place-items-center">{playing ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" className="ml-0.5" />}</motion.button>
                <div className="flex-1"><Waveform active={playing} bars={40} height={48} color="#8E83FF" speed={speed} /></div>
              </div>
              <div className="mt-4">
                <div className="flex justify-between text-xs font-semibold text-cream/60 mb-1"><span>0.6× slow</span><span className="text-white text-sm font-bold">{speed.toFixed(2)}× speed</span><span>1.5× fast</span></div>
                <input type="range" min={0.6} max={1.5} step={0.05} value={speed} onChange={(e) => setSpeed(+e.target.value)} aria-label="Playback speed" className="w-full" style={{ accentColor: '#8E83FF' }} />
              </div>
              <button onClick={() => setReveal(!reveal)} className="mt-2 text-sm font-semibold text-cream/80 flex items-center gap-1.5"><Eye size={15} /> {reveal ? 'Hide' : 'Reveal'} transcript</button>
              <AnimatePresence>{reveal && <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="text-cream/90 mt-2 overflow-hidden">“{content[type].clip}”</motion.p>}</AnimatePresence>
            </div>

            <div className="mt-5"><Quiz type={type} onAnswer={(ok) => { if (sel !== 'mix') recordListen(sel, ok) }} /></div>
            <ReadbackPanel clipId={type === 'dictation' ? 'dictation' : type === 'keypoint' ? 'keypoint' : type === 'action' ? 'action' : 'number'} heard={heard} />
          </Card>
        </Rise>
      </div>

      <Rise className="mt-5"><Card className="p-5 sm:p-6">
        <h2 className="font-bold text-lg">Where you struggle most</h2>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">{sorted.slice(0, 3).map((x, i) => (
          <div key={x.id} className="rounded-2xl bg-cream p-4 flex items-center gap-4"><Ring value={x.acc} size={64} stroke={8} color="#F4623A" delay={i * 0.1}><span className="text-sm font-bold"><CountUp to={x.acc} suffix="%" /></span></Ring>
            <div><div className="font-semibold">{x.name}</div><div className="text-xs text-mint font-semibold">+{x.delta} pts this month</div></div></div>))}</div>
      </Card></Rise>
    </Stagger>
  )
}
