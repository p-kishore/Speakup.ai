'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, Flame, Headphones, Lightbulb, Loader2, Mic, Pause, Play, Square, Volume2, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNav } from '@/components/nav'
import { usePractice } from '@/components/practice'
import { transcribeTake, useRecorder } from '@/components/useRecorder'
import { Btn, Card, Chip, CountUp, Meter, Ring, Waveform, cx } from '@/components/ui'
import { ReadbackPanel } from '@/components/ReadbackPanel'
import { PlainList } from '@/components/screens/PlainRoom'
import { LiveStrip, PhraseUpgrades, RefusalCard, SayItBetter } from '@/components/SayItBetter'
import { requestScore } from '@/lib/client-score'
import { scoreGate } from '@/lib/honesty'
import { recognitionNotice } from '@/lib/recognition'
import { pushPatterns, type PatternKind } from '@/lib/plan'
import { rememberLoop, snapshotOf, workplaceRewrite, type LoopSnapshot } from '@/lib/loops'
import { playVoice, speak, stopPlayback } from '@/lib/speech'
import { uploadRecording } from '@/lib/sync'
import type { MarkedWord, ScoreResult } from '@/lib/types'

type Step = 'warmup' | 'drill' | 'review' | 'retry' | 'score' | 'listen' | 'takeaway'
const order: Step[] = ['warmup', 'drill', 'listen', 'takeaway']
const segLabel: Record<string, string> = { warmup: 'Warm-up · 2 min', drill: 'Core drill · 5 min', listen: 'Listen · 3 min', takeaway: 'Takeaway' }

type Tok = { w: string; kind: 'n' | 'f' | 'h'; seg: string }
const segs: { tag: string; text: string }[] = [
  { tag: 'Past', text: 'So, [um,] quick update on the migration. Since last week we finished the data mapping.' },
  { tag: 'Present', text: '[Basically,] we are, [uh,] about seventy percent through testing, and <I think maybe> we are amber but recoverable.' },
  { tag: 'Future', text: 'Next, cutover is the twenty eighth of November. [Um,] the risk is the test environment.' },
  { tag: 'Ask', text: '[Actually,] what I need from you is a decision by Thursday.' },
]
function tokenize(): Tok[] {
  const out: Tok[] = []
  segs.forEach((s) => s.text.split(/(\[[^\]]+\]|<[^>]+>)/).filter(Boolean).forEach((chunk) => {
    if (chunk.startsWith('[')) out.push({ w: chunk.slice(1, -1), kind: 'f', seg: s.tag })
    else if (chunk.startsWith('<')) out.push({ w: chunk.slice(1, -1), kind: 'h', seg: s.tag })
    else chunk.trim().split(/\s+/).filter(Boolean).forEach((w) => out.push({ w, kind: 'n', seg: s.tag }))
  }))
  return out
}
const sampleText = () => tokenize().map((t) => t.w).join(' ')
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

function Words({ words }: { words: { w: string; kind: 'n' | 'f' | 'h' }[] }) {
  return (
    <p className="text-[19px] sm:text-xl leading-[1.7]">
      {words.map((t, i) => (
        <span key={i} className={cx('inline-block mr-1.5', t.kind === 'f' && 'rounded-md px-1.5 bg-coral text-white font-semibold', t.kind === 'h' && 'rounded-md px-1.5 bg-sun text-ink font-semibold')}>{t.w}</span>
      ))}
    </p>
  )
}

export default function Session() {
  const { go, streak } = useNav()
  const { completeSession, state } = usePractice()
  const [step, setStep] = useState<Step>('warmup')
  const [score, setScore] = useState<ScoreResult | null>(null)
  const [said, setSaid] = useState('')
  const [audioUrl, setAudioUrl] = useState<string | undefined>()
  const [refusal, setRefusal] = useState<{ title: string; reason: string } | null>(null)
  const [loopRewrite, setLoopRewrite] = useState({ rewrite: '', reason: '' })
  const [compare, setCompare] = useState<{ before: LoopSnapshot; after?: LoopSnapshot } | null>(null)
  const priorSnap = useRef<LoopSnapshot | null>(null)
  const idx = step === 'score' || step === 'review' || step === 'retry' ? 1 : order.indexOf(step)
  useEffect(() => () => stopPlayback(), [])
  const uk = state.meetings.find((m) => m.country === 'UK')
  const director = uk?.who?.split(' ')[0] || 'Eleanor'

  const brief = 'Migration is amber, testing is at 70%, cutover is the 28th. You need one decision by Thursday.'
  function finish(next: ScoreResult, transcript: string, url?: string) {
    const gate = scoreGate(transcript, brief)
    const kinds: PatternKind[] = []
    if (next.fillersPerMin >= 4) kinds.push('filler')
    if (next.hedgeCount >= 1) kinds.push('hedge')
    if ((next.askAtSec != null && next.askAtSec > 12) || next.structure < 68) kinds.push('late-headline')
    if (next.fixes.length) kinds.push('grammar')
    if (gate.ok) pushPatterns(kinds)
    const rewrite = workplaceRewrite(transcript)
    const snap = snapshotOf(next)
    const before = priorSnap.current ?? snap
    const after = priorSnap.current ? snap : undefined
    setLoopRewrite(rewrite)
    setSaid(transcript)
    setAudioUrl(url)
    setCompare({ before, after })
    if (!gate.ok) {
      setRefusal(gate)
      setScore(null)
      setStep('retry')
      return
    }
    priorSnap.current = snap
    rememberLoop({
      id: `loop-${Date.now()}`,
      at: new Date().toISOString(),
      source: 'session',
      prompt: brief,
      transcript,
      rewrite: rewrite.rewrite,
      reason: rewrite.reason,
      before,
      after,
    })
    setRefusal(null)
    setScore(next)
    setStep('review')
  }

  return (
    <div className="min-h-screen flex flex-col">
      <div className="mx-auto w-full max-w-4xl px-5 pt-5">
        <div className="flex items-center gap-4">
          <button onClick={() => go('home')} aria-label="Close session" className="h-10 w-10 grid place-items-center rounded-full bg-white border border-line hover:bg-sand"><X size={18} /></button>
          <div className="flex-1 flex gap-2" aria-hidden="true">
            {order.map((s, i) => (
              <div key={s} className="flex-1"><div className="h-2 rounded-full bg-sand overflow-hidden"><motion.div className="h-full rounded-full bg-coral" initial={false} animate={{ width: i < idx ? '100%' : i === idx ? '55%' : '0%' }} transition={{ duration: 0.6 }} /></div></div>
            ))}
          </div>
          <div className="hidden sm:flex items-center gap-1.5 text-sm font-bold text-[#7A4E00] bg-sun-soft rounded-full px-3 h-9"><Flame size={15} className="text-sun" fill="#FFB938" /> {streak}</div>
        </div>
        <div className="mt-3 text-sm font-semibold text-ink-soft">{step === 'score' ? 'Core drill · your score' : segLabel[step]}</div>
      </div>
      <div className="mx-auto w-full max-w-4xl px-5 py-6 flex-1">
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>
            {step === 'warmup' && <Warmup next={() => setStep('drill')} />}
            {step === 'drill' && <Drill director={director} onScored={finish} />}
            {step === 'retry' && refusal && <RefusalCard title={refusal.title} reason={refusal.reason} onRetry={() => { setRefusal(null); setStep('drill') }} />}
            {step === 'review' && score && compare && (
              <div>
                <SayItBetter transcript={said} rewrite={loopRewrite.rewrite} reason={loopRewrite.reason} before={compare.before} after={compare.after} audioUrl={audioUrl} onAgain={() => setStep('drill')} onContinue={() => setStep('score')} continueLabel="See the score" />
                <PhraseUpgrades transcript={said} onRespeak={() => setStep('drill')} />
              </div>
            )}
            {step === 'score' && score && <ScoreView score={score} text={said} next={() => setStep('listen')} />}
            {step === 'listen' && <Listen next={() => setStep('takeaway')} />}
            {step === 'takeaway' && score && <Takeaway score={score} onDone={() => completeSession({ kind: 'daily', minutes: 10, transcript: said, framework: 'ppf', score, prompt: `Status update to ${director}` })} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

function Warmup({ next }: { next: () => void }) {
  const words = 'Three things matter today: the date, the risk, and the decision I need from you.'.split(' ')
  const [i, setI] = useState(0)
  const [wpm, setWpm] = useState(140)
  const [left, setLeft] = useState(120)
  const [run, setRun] = useState(true)
  useEffect(() => { if (!run) return; const t = setInterval(() => setI((x) => (x + 1) % (words.length + 2)), 60000 / wpm); return () => clearInterval(t) }, [run, wpm, words.length])
  useEffect(() => { if (!run) return; const t = setInterval(() => setLeft((x) => Math.max(0, x - 1)), 1000); return () => clearInterval(t) }, [run])
  return (
    <div className="text-center">
      <Chip tone="sun">Warm-up · Pace at the beat</Chip>
      <h1 className="display text-3xl sm:text-5xl font-semibold mt-4">Land each word on the pulse.</h1>
      <p className="text-ink-soft mt-3 max-w-xl mx-auto">Read along out loud. Pause briefly at every comma. Aim for a steady <b className="text-ink">{wpm} words a minute</b>.</p>
      <div className="mt-8 rounded-[36px] bg-white border border-line shadow-pop p-6 sm:p-10 relative overflow-hidden">
        <div className="flex justify-center mb-8">
          <Ring value={(left / 120) * 100} size={150} stroke={10} color="#FFB938">
            <div className="text-center"><div className="text-3xl font-bold tabular-nums">{fmt(left)}</div><div className="text-[11px] text-ink-mute font-semibold">remaining</div></div>
          </Ring>
        </div>
        <p className="display text-3xl sm:text-4xl leading-[1.4] font-medium">
          {words.map((w, k) => (
            <span key={k} className={cx('inline-block mr-3 transition-all duration-150', k === i ? 'text-coral-dark scale-110' : k < i ? 'text-ink' : 'text-ink-mute')}>{w}</span>
          ))}
        </p>
        <div className="mt-8 max-w-sm mx-auto">
          <label className="flex justify-between text-xs font-semibold text-ink-mute mb-1" htmlFor="warmup-pace"><span>Slower</span><span>{wpm} WPM</span><span>Faster</span></label>
          <input id="warmup-pace" type="range" min={100} max={180} value={wpm} onChange={(e) => setWpm(+e.target.value)} className="w-full" />
        </div>
      </div>
      <div className="mt-6 flex justify-center gap-3">
        <Btn variant="white" onClick={() => setRun(!run)}>{run ? <><Pause size={16} /> Pause</> : <><Play size={16} fill="currentColor" /> Resume</>}</Btn>
        <Btn onClick={next}>I’m warmed up <ArrowRight size={16} /></Btn>
      </div>
    </div>
  )
}

function Drill({ director, onScored }: { director: string; onScored: (s: ScoreResult, text: string, audioUrl?: string) => void }) {
  const rec = useRecorder()
  const toks = useMemo(() => tokenize(), [])
  const [mode, setMode] = useState<'ready' | 'live' | 'sample' | 'analyze' | 'type'>('ready')
  const [typed, setTyped] = useState('')
  const [n, setN] = useState(0)
  const [ana, setAna] = useState(0)
  const [flash, setFlash] = useState<string | null>(null)
  const scored = useRef(false)

  useEffect(() => {
    if (mode !== 'sample') return
    const t = setInterval(() => setN((x) => (x >= toks.length ? x : x + 1)), 280)
    return () => clearInterval(t)
  }, [mode, toks.length])
  useEffect(() => {
    if (mode !== 'sample') return
    const t = toks[n - 1]
    if (t && t.kind !== 'n') {
      setFlash(t.w)
      const id = window.setTimeout(() => setFlash(null), 900)
      return () => clearTimeout(id)
    }
  }, [n, mode, toks])
  useEffect(() => {
    if (mode !== 'analyze') return
    const t = setInterval(() => setAna((x) => x + 1), 700)
    return () => clearInterval(t)
  }, [mode])

  async function finishSample() {
    if (scored.current) return
    scored.current = true
    setMode('analyze')
    const text = sampleText()
    const words = text.split(/\s+/).filter(Boolean).length
    const durationSec = Math.max(20, Math.round((words / 142) * 60))
    const score = await requestScore({ text, durationSec, framework: 'ppf' })
    onScored(score, text)
  }
  async function submitTyped() {
    const text = typed.trim()
    const words = text.split(/\s+/).filter(Boolean).length
    const durationSec = Math.max(8, Math.round((Math.max(words, 1) / 140) * 60))
    const score = await requestScore({ text: text || ' ', durationSec, framework: 'ppf' })
    onScored(score, text)
  }
  useEffect(() => {
    if (mode === 'sample' && n >= toks.length && n > 0) {
      const id = window.setTimeout(() => void finishSample(), 500)
      return () => clearTimeout(id)
    }
    // finishSample is stable enough for this one-shot sample playback
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, n, toks.length])
  async function startLive() {
    const ok = await rec.start()
    if (ok) setMode('live')
  }
  async function stopLive() {
    setMode('analyze')
    const take = await rec.stop()
    let text = (take.transcript || '').trim()
    let words = undefined as { word: string; start: number; end: number }[] | undefined
    let heard = take.duration
    try {
      const tr = await transcribeTake(take)
      text = (tr.text || take.transcript || '').trim()
      words = tr.words
      heard = take.duration || tr.durationSec
    } catch { /* score whatever the browser already heard */ }
    if (!text) {
      setMode('ready')
      const noSpeech = typeof window !== 'undefined' && !('SpeechRecognition' in window) && !('webkitSpeechRecognition' in window)
      rec.setError(noSpeech
        ? 'This browser has no speech recognition, and there is no transcription key. Play the sample take, or try Chrome.'
        : 'We didn’t catch any words. Move closer and try again, or play the sample take.')
      return
    }
    const score = await requestScore({ text, words, durationSec: heard, framework: 'ppf' })
    const id = `daily-${Date.now()}`
    if (take.blob) void uploadRecording(take.blob, id, text, words || [], take.duration)
    onScored(score, text, take.blob ? URL.createObjectURL(take.blob) : undefined)
  }

  const liveFillers = rec.live.split(/\s+/).filter((w) => /^(um|uh|er|ah|basically|actually)[,.!?]*$/i.test(w)).length
  const sampleFillers = toks.slice(0, n).filter((t) => t.kind !== 'n').length
  const cur = n > 0 ? toks[Math.min(n, toks.length) - 1].seg : ''

  if (mode === 'analyze') {
    const lines = ['Transcribing with word timestamps', 'Counting fillers and pauses', 'Checking against Past · Present · Future', 'Writing your coaching note']
    return (
      <div className="max-w-md mx-auto text-center pt-10" role="status">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: 'linear' }} className="mx-auto h-20 w-20 rounded-full border-[6px] border-sand border-t-coral" />
        <h2 className="display text-3xl font-semibold mt-8">Listening back…</h2>
        <div className="mt-6 space-y-2.5 text-left">{lines.map((l, i) => (
          <div key={l} className="flex items-center gap-3 rounded-2xl bg-white border border-line px-4 py-3">
            {i < ana ? <span className="h-6 w-6 rounded-full bg-mint text-white grid place-items-center"><Check size={14} strokeWidth={4} /></span> : <Loader2 size={22} className={cx('text-coral', i === ana && 'animate-spin')} />}<span className="font-medium">{l}</span></div>))}</div>
      </div>
    )
  }

  const recording = mode === 'live' || mode === 'sample'
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2"><Chip tone="coral">Core drill</Chip><Chip tone="sand">Past · Present · Future</Chip><Chip tone="sand">60 seconds</Chip></div>
      <h1 className="display text-3xl sm:text-5xl font-semibold mt-4 leading-tight">Give a status update to {director}, your UK Programme Director.</h1>
      <p className="text-ink-soft mt-2 text-lg">Migration is amber, testing is at 70%, cutover is the 28th. You need one decision by Thursday.</p>
      <p className="mt-3 text-sm text-ink-mute max-w-2xl">{recognitionNotice(rec.onDevice)}</p>
      {rec.error && mode === 'ready' && <div role="alert" className="mt-4 rounded-2xl bg-coral-soft text-coral-dark px-4 py-3 text-sm font-semibold">{rec.error}</div>}

      <div className="mt-6 grid grid-cols-1 md:grid-cols-[1fr_220px] gap-4">
        <Card className={cx('p-6 sm:p-8 relative overflow-hidden min-h-[360px] flex flex-col', recording && 'border-coral/40')}>
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold">{recording ? <><span className="h-2.5 w-2.5 rounded-full bg-coral animate-pulse" /> Recording</> : <span className="text-ink-mute">Ready when you are</span>}</div>
            <div className="font-bold tabular-nums text-lg">{fmt(mode === 'live' ? rec.seconds : mode === 'sample' ? Math.min(60, Math.round(n * 0.28)) : 0)} <span className="text-ink-mute font-medium">/ 1:00</span></div>
          </div>
          <div className="relative flex-1 flex flex-col justify-center py-4 min-h-[140px]">
            {mode === 'ready' && <p className="text-center text-ink-soft text-lg px-4">Tap the mic and speak naturally. Fillers are flagged as you go. If the microphone is blocked, play the sample take.</p>}
            {mode === 'type' && (
              <label className="block text-left">
                <span className="sr-only">Type this take</span>
                <textarea value={typed} onChange={(e) => setTyped(e.target.value)} rows={4} className="w-full rounded-2xl border-2 border-line p-3 outline-none focus:border-coral" placeholder="Type the status update you would have said" />
              </label>
            )}
            {mode === 'sample' && <Words words={toks.slice(0, n).map((t) => ({ w: t.w, kind: t.kind }))} />}
            {mode === 'live' && <p className="text-[19px] sm:text-xl leading-[1.7]">{rec.live || <span className="text-ink-mute">Listening…</span>}</p>}
          </div>
          <div className="relative"><Waveform active={recording} levels={mode === 'live' ? rec.levels : undefined} bars={48} height={72} color="#F4623A" /></div>
          {mode === 'live' && <LiveStrip text={rec.live} elapsed={rec.seconds} active />}
          <div className="relative mt-5 flex items-center justify-center gap-3">
            {mode === 'ready' && (
              <button type="button" onClick={() => void startLive()} className="relative h-20 w-20 rounded-full bg-coral text-white grid place-items-center shadow-coral" aria-label="Start recording">
                <span className="absolute inset-0 rounded-full bg-coral animate-ping2" /><Mic size={32} className="relative" />
              </button>
            )}
            {mode === 'live' && <button type="button" onClick={() => void stopLive()} className="h-20 w-20 rounded-full bg-ink text-white grid place-items-center shadow-pop" aria-label="Stop recording"><Square size={26} fill="currentColor" /></button>}
            {mode === 'sample' && <button type="button" onClick={() => void finishSample()} className="h-20 w-20 rounded-full bg-ink text-white grid place-items-center shadow-pop" aria-label="Stop sample"><Square size={26} fill="currentColor" /></button>}
            {mode === 'type' && <Btn onClick={() => void submitTyped()}>Score this take</Btn>}
          </div>
          {mode === 'ready' && (
            <div className="relative mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1">
              <button type="button" onClick={() => { setN(0); setMode('sample'); speak(sampleText()) }} className="text-sm font-semibold text-ink-soft underline">No microphone? Play a sample take</button>
              <button type="button" onClick={() => setMode('type')} className="text-sm font-semibold text-ink-soft underline">Type this take</button>
            </div>
          )}
          {mode === 'type' && <button type="button" onClick={() => setMode('ready')} className="relative mt-3 text-sm font-semibold text-ink-soft underline">Back to the mic</button>}
          <AnimatePresence>{flash && mode === 'sample' && <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute right-6 top-16 rounded-full bg-coral text-white text-sm font-bold px-3 py-1.5 shadow-coral">“{flash}” caught</motion.div>}</AnimatePresence>
        </Card>
        <div className="grid grid-cols-2 md:grid-cols-1 gap-4 content-start">
          <Card className="p-4"><div className="text-xs font-bold text-ink-mute uppercase tracking-wider">Live pace</div><div className="text-3xl font-bold tabular-nums mt-1">{mode === 'sample' ? 142 : mode === 'live' && rec.seconds > 2 ? Math.round((rec.live.split(/\s+/).filter(Boolean).length / rec.seconds) * 60) : '–'}<span className="text-sm font-medium text-ink-mute ml-1">WPM</span></div>
            <div className="text-[11px] text-ink-mute mt-1.5">Target 130–150. Delivery signal, not an accent score.</div></Card>
          <Card className="p-4"><div className="text-xs font-bold text-ink-mute uppercase tracking-wider">Fillers caught</div><div className="text-3xl font-bold tabular-nums mt-1">{mode === 'live' ? liveFillers : mode === 'sample' ? sampleFillers : 0}</div></Card>
          <Card className="p-4 col-span-2 md:col-span-1"><div className="text-xs font-bold text-ink-mute uppercase tracking-wider mb-2">Framework</div>
            <div className="space-y-1.5">{segs.map((s) => { const hit = mode === 'sample' && n > 0 && segs.findIndex((x) => x.tag === cur) >= segs.indexOf(s); return (
              <div key={s.tag} className="flex items-center gap-2 text-sm font-semibold"><span className={cx('h-5 w-5 rounded-full grid place-items-center border-2', hit ? 'bg-mint border-mint text-white' : 'border-line')}>{hit && <Check size={11} strokeWidth={4} />}</span><span className={hit ? 'text-ink' : 'text-ink-mute'}>{s.tag}</span></div>) })}</div></Card>
        </div>
      </div>
      <div className="mt-4 rounded-2xl bg-sun-soft p-4 flex gap-3 text-sm"><Lightbulb size={18} className="text-sun shrink-0 mt-0.5" /><span><b>Tip:</b> start with your RAG status. “Amber but recoverable” in the first five words.</span></div>
    </div>
  )
}

const tones = { pace: '#1FA67A', fillers: '#F4623A', pauses: '#1FA67A', structure: '#FFB938', conciseness: '#5B4BF0', clarity: '#1FA67A' }

function ScoreView({ score, text, next }: { score: ScoreResult; text: string; next: () => void }) {
  const rows = [
    { l: 'Pace', v: score.pace, u: 'WPM', d: 0, pct: Math.min(100, (score.pace / 180) * 100), note: score.pace >= 130 && score.pace <= 150 ? 'In the 130–150 target band' : 'Aim for 130–150 on the numbers', rel: 'High' },
    { l: 'Fillers', v: score.fillersPerMin, u: '/min', d: 1, pct: Math.max(8, 100 - score.fillersPerMin * 12), note: 'Target under 4.', rel: 'High' },
    { l: 'Pauses', v: score.pauses, u: '/100', d: 0, pct: score.pauses, note: 'Deliberate silence before the key number.', rel: 'High' },
    { l: 'Structure', v: score.structure, u: '/100', d: 0, pct: score.structure, note: score.askAtSec != null ? `Ask around ${score.askAtSec}s` : 'Look for an early ask', rel: 'Medium' },
    { l: 'Conciseness', v: score.conciseness, u: '/100', d: 0, pct: score.conciseness, note: `${score.wordCount} words`, rel: 'Medium' },
    { l: 'Clarity', v: score.clarity, u: '/100', d: 0, pct: score.clarity, note: 'Intelligibility, not accent', rel: 'Medium' },
  ]
  const marked: MarkedWord[] = score.marked.length ? score.marked : text.split(/\s+/).filter(Boolean).map((w) => ({ word: w, kind: 'n' as const }))
  return (
    <div>
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div><Chip tone="mint"><Check size={12} strokeWidth={4} /> Take scored</Chip>
          <h1 className="display text-3xl sm:text-5xl font-semibold mt-3">{score.structure >= 70 ? 'Clear. Keep that opener.' : 'Clear and calm. The ask came late.'}</h1></div>
        <Chip tone="sand">{score.source === 'ai' ? 'Model + timestamps' : 'Scored on this device'}</Chip>
      </div>
      <div className="mt-6 grid grid-cols-2 md:grid-cols-3 gap-3">
        {rows.map((m, i) => (
          <motion.div key={m.l} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="rounded-3xl bg-white border border-line shadow-soft p-4 sm:p-5">
            <div className="flex items-center justify-between"><span className="text-xs font-bold text-ink-mute uppercase tracking-wider">{m.l}</span><span className="text-[10px] font-bold text-ink-mute">{m.rel}</span></div>
            <div className="text-3xl sm:text-4xl font-bold mt-1"><CountUp to={m.v} decimals={m.d} /><span className="text-sm font-medium text-ink-mute ml-1">{m.u}</span></div>
            <div className="mt-2"><Meter value={m.pct} color={tones[m.l.toLowerCase() as keyof typeof tones] || '#F4623A'} h={6} /></div>
            <p className="text-xs text-ink-soft mt-2">{m.note}</p>
          </motion.div>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-1 md:grid-cols-[1.4fr_1fr] gap-4">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-3"><h3 className="font-bold">Your take, annotated</h3><div className="flex gap-2 text-xs font-semibold"><span className="rounded px-2 py-0.5 bg-coral text-white">filler</span><span className="rounded px-2 py-0.5 bg-sun">hedge</span></div></div>
          <Words words={marked.map((m) => ({ w: m.word, kind: m.kind }))} />
        </Card>
        <div className="space-y-4">
          <Card className="p-5 bg-ink text-cream border-ink"><div className="flex items-center gap-2 text-sun text-sm font-bold"><Lightbulb size={16} /> Coach note</div>
            <p className="display text-xl mt-2 leading-snug">{score.takeaway}</p></Card>
          <Card className="p-5"><div className="text-xs font-bold text-ink-mute uppercase tracking-wider">Delivery signals</div>
            <div className="mt-3 flex flex-wrap gap-2"><Chip tone="sun">Hedges · {score.hedgeCount}</Chip><Chip tone="mint">Fillers · {score.fillerCount}</Chip><Chip tone="iris">Pauses · {score.pauseCount}</Chip></div>
            <p className="text-[11px] text-ink-mute mt-3 leading-relaxed">Directional signals from your words and timing. Not a claim about confidence, and never an accent score.</p></Card>
          <Card className="p-5"><div className="text-xs font-bold text-ink-mute uppercase tracking-wider mb-3">Plain for the room</div><PlainList text={text} /></Card>
        </div>
      </div>
      <div className="mt-6 flex justify-end"><Btn size="lg" onClick={next}>Next: Listen · 3 min <ArrowRight size={18} /></Btn></div>
    </div>
  )
}

function Listen({ next }: { next: () => void }) {
  const { recordListen } = usePractice()
  const [playing, setPlaying] = useState(false)
  const [heard, setHeard] = useState(false)
  const [rate, setRate] = useState(1)
  const [pick, setPick] = useState<number | null>(null)
  const text = 'Right, so we have fifteen days left and fifty thousand in budget. I need the sign-off by Friday.'
  const opts = ['15 days · £50k', '50 days · £15k', '15 days · £15k', '50 days · £50k']
  const correct = 0
  useEffect(() => () => stopPlayback(), [])
  async function toggle() {
    if (playing) { stopPlayback(); setPlaying(false); return }
    setPlaying(true)
    setHeard(true)
    const ok = await playVoice(text, { rate, lang: 'en-GB', accent: 'sc', onend: () => setPlaying(false) })
    if (!ok) { setPlaying(false) }
  }
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2"><Chip tone="iris"><Headphones size={12} /> Listen</Chip><Chip tone="sand">Scottish · Glasgow</Chip><Chip tone="sand">Spot the number</Chip></div>
      <h1 className="display text-3xl sm:text-5xl font-semibold mt-4">Catch the numbers. They’re where meetings go wrong.</h1>
      <Card className="mt-6 p-6 sm:p-8 bg-iris text-white border-iris relative overflow-hidden">
        <div className="relative flex items-center gap-5">
          <button type="button" onClick={() => void toggle()} className="h-16 w-16 shrink-0 rounded-full bg-white text-iris grid place-items-center shadow-pop" aria-label={playing ? 'Pause clip' : 'Play clip'}>{playing ? <Pause size={26} fill="currentColor" /> : <Play size={26} fill="currentColor" className="ml-1" />}</button>
          <div className="flex-1 min-w-0"><Waveform active={playing} bars={40} height={56} color="#fff" speed={rate} /></div>
        </div>
        <div className="relative mt-5 flex items-center justify-between flex-wrap gap-3">
          <div className="flex gap-2" role="group" aria-label="Playback speed">{[0.75, 1, 1.25].map((r) => <button key={r} type="button" onClick={() => setRate(r)} className={cx('rounded-full px-3.5 h-9 text-sm font-bold', rate === r ? 'bg-white text-iris' : 'bg-white/15 text-white')}>{r}×</button>)}</div>
          <span className="text-sm font-semibold text-white/80 flex items-center gap-1.5"><Volume2 size={15} /> A generated voice, never scraped audio</span>
        </div>
      </Card>
      <h2 className="font-bold text-xl mt-8">How many days remain, and what is the budget?</h2>
      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {opts.map((o, i) => {
          const st = pick === null ? 'idle' : i === correct ? 'right' : i === pick ? 'wrong' : 'dim'
          return (
            <button key={o} type="button" disabled={pick !== null} onClick={() => { setPick(i); recordListen('sc', i === correct); if (i !== correct) pushPatterns(['missed-number']) }}
              className={cx('rounded-2xl border-2 px-5 py-4 text-left font-semibold text-lg flex items-center justify-between', st === 'idle' && 'bg-white border-line hover:border-iris', st === 'right' && 'bg-mint-soft border-mint', st === 'wrong' && 'bg-coral-soft border-coral', st === 'dim' && 'bg-white border-line opacity-50')}>
              {o}{st === 'right' && <Check className="text-mint" strokeWidth={3} />}{st === 'wrong' && <X className="text-coral" strokeWidth={3} />}</button>)
        })}
      </div>
      {pick !== null && <div className="mt-4 rounded-3xl bg-white border border-line shadow-soft p-5"><div className="font-bold">{pick === correct ? 'Nice catch.' : 'Close. Teens and tens sound alike.'}</div><p className="mt-2 text-ink-soft">Listen for stress: <b>fif-TEEN</b> versus <b>FIF-ty</b>. Confirm aloud: “Fifteen one-five, or fifty five-zero?”</p></div>}
      <ReadbackPanel clipId="session-glasgow" heard={heard} />
      <div className="mt-6 flex justify-end"><Btn size="lg" disabled={pick === null} aria-disabled={pick === null} className={pick === null ? 'opacity-40 pointer-events-none' : ''} onClick={next}>See today’s takeaway <ArrowRight size={18} /></Btn></div>
    </div>
  )
}

function Takeaway({ score, onDone }: { score: ScoreResult; onDone: () => void }) {
  const { go, streak } = useNav()
  const once = useRef(false)
  useEffect(() => {
    if (once.current) return
    once.current = true
    onDone()
  }, [onDone])
  return (
    <div className="text-center relative pt-6">
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="mx-auto h-24 w-24 rounded-full bg-mint text-white grid place-items-center shadow-pop"><Check size={48} strokeWidth={3.5} /></motion.div>
      <h1 className="display text-4xl sm:text-6xl font-semibold mt-6">Session complete.</h1>
      <p className="text-ink-soft text-lg mt-2">10 minutes. Streak <b className="text-ink"><CountUp to={Math.max(streak, 1)} duration={0.6} /></b>. Tomorrow’s plan on Today will use what was hard.</p>
      <div className="mt-8 mx-auto max-w-xl rounded-[32px] bg-ink text-cream p-7 text-left shadow-pop relative overflow-hidden">
        <Chip tone="coral">Your one takeaway</Chip>
        <p className="display text-2xl sm:text-3xl mt-3 leading-snug">{score.takeaway}</p>
        <div className="grid grid-cols-3 gap-2 mt-5 text-center">{[['Structure', String(score.structure)], ['Fillers', String(score.fillersPerMin)], ['Clarity', String(score.clarity)]].map(([a, b]) => <div key={a} className="rounded-2xl bg-white/10 py-2.5"><div className="text-lg font-bold">{b}</div><div className="text-[11px] text-cream/60">{a}</div></div>)}</div>
      </div>
      <div className="mt-8 flex justify-center gap-3 flex-wrap"><Btn variant="white" onClick={() => go('progress')}>See my progress</Btn><Btn onClick={() => go('home')}>Back to today</Btn></div>
    </div>
  )
}
