'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, ArrowRight, Check, Lightbulb, Mic, RotateCcw, Square, Volume2, VolumeX, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNav } from '@/components/nav'
import { usePractice } from '@/components/practice'
import { transcribeTake, useRecorder } from '@/components/useRecorder'
import { Avatar, Btn, Card, Chip, CodePill, CountUp, Waveform, cx } from '@/components/ui'
import { Dots } from '@/components/screens/Scenarios'
import { frameworks, scenarios } from '@/data/data'
import { LiveStrip, PhraseUpgrades, SayItBetter } from '@/components/SayItBetter'
import { requestScore } from '@/lib/client-score'
import { scoreGate } from '@/lib/honesty'
import { rememberLoop, snapshotOf, workplaceRewrite, type LoopSnapshot } from '@/lib/loops'
import { recognitionNotice } from '@/lib/recognition'
import { RECOVERY_PHRASES, scoreRecovery, type RecoveryScore } from '@/lib/recovery'
import { scoreAll } from '@/lib/scoring'
import { personalizeScenario } from '@/lib/personalize'
import { playVoice, stopPlayback } from '@/lib/speech'
import type { ScoreResult } from '@/lib/types'

const dialLabels = ['Light', 'Medium', 'Heavy']

interface Msg { who: 'ai' | 'user'; text: string; int?: boolean }

export default function Rehearsal() {
  const { go, params } = useNav()
  const { state, completeSession } = usePractice()
  const base = scenarios.find((s) => s.id === params.scenario) ?? scenarios[0]
  const sc = useMemo(() => personalizeScenario(base, state.meetings, !state.sample), [base, state.meetings, state.sample])
  const fw = frameworks.find((f) => f.id === sc.framework)!
  const scriptedUser = [sc.script.user0, sc.script.user1, sc.script.user2]
  const [msgs, setMsgs] = useState<Msg[]>([{ who: 'ai', text: params.opener || sc.script.ai0 }])
  const [status, setStatus] = useState<'await' | 'recording' | 'thinking' | 'speaking' | 'done' | 'repair'>('await')
  const [draft, setDraft] = useState('')
  const [lastAudio, setLastAudio] = useState<string | undefined>()
  const [lastLoop, setLastLoop] = useState<{ text: string; rewrite: string; reason: string; before: LoopSnapshot; after?: LoopSnapshot } | null>(null)
  const [repairWhy, setRepairWhy] = useState('')
  const [recovery, setRecovery] = useState<RecoveryScore | null>(null)
  const interruptAt = useRef<number | null>(null)
  const [voice, setVoice] = useState(false)
  const [dials, setDials] = useState({ Accent: 2, Pace: 2, Interruptions: sc.level, Hostility: sc.stakes === 'High' ? 2 : 1 })
  const [hint, setHint] = useState<string | null>(null)
  const [debrief, setDebrief] = useState<{ headline: string; note: string; structure: number; fillers: number; recovery: number } | null>(null)
  const [score, setScore] = useState<ScoreResult | null>(null)
  const rec = useRecorder()
  const scroller = useRef<HTMLDivElement>(null)
  const userTurns = msgs.filter((m) => m.who === 'user').length

  useEffect(() => { scroller.current?.scrollTo({ top: 9999, behavior: 'smooth' }) }, [msgs, status, hint])
  useEffect(() => () => stopPlayback(), [])

  async function speakIf(text: string) {
    if (!voice) return
    setStatus('speaking')
    await playVoice(text, { lang: sc.country === 'US' ? 'en-US' : 'en-GB', accent: sc.country === 'US' ? 'us' : 'uk', rate: dials.Pace === 3 ? 1.15 : dials.Pace === 1 ? 0.9 : 1 })
    setStatus('await')
  }

  async function submit(text: string) {
    const clean = text.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim()
    const gate = scoreGate(clean)
    if (!clean || !gate.ok) {
      setDraft(clean)
      setRepairWhy(gate.ok ? 'Say a full sentence so this turn can count.' : gate.reason)
      setStatus('repair')
      return
    }
    const prev = msgs[msgs.length - 1]
    if (prev?.who === 'ai' && prev.int) {
      const elapsed = interruptAt.current ? (performance.now() - interruptAt.current) / 1000 : undefined
      setRecovery(scoreRecovery({ interruption: prev.text, reply: clean, elapsedSec: elapsed }))
    }
    const history = [...msgs, { who: 'user' as const, text: clean }]
    const local = scoreAll({ text: clean, durationSec: Math.max(8, clean.split(/\s+/).length / 2.2) })
    const better = workplaceRewrite(clean)
    const snap = snapshotOf(local)
    const before = lastLoop ? (lastLoop.after ?? lastLoop.before) : snap
    const after = lastLoop ? snap : undefined
    setLastLoop({ text: clean, rewrite: better.rewrite, reason: better.reason, before, after })
    rememberLoop({ id: `reh-${Date.now()}`, at: new Date().toISOString(), source: 'rehearsal', prompt: sc.title, transcript: clean, rewrite: better.rewrite, reason: better.reason, before, after })
    setMsgs(history)
    setStatus('thinking')
    try {
    const res = await fetch('/api/rehearse', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        scenarioId: sc.id,
        who: sc.who,
        role: sc.role,
        country: sc.country,
        tone: sc.tone,
        stakes: sc.stakes,
        history,
        userText: clean,
        hostility: dials.Hostility,
        interruptions: dials.Interruptions,
      }),
    })
    const data = await res.json()
    setHint(data.hint || sc.script.hint)
    const reply: Msg = { who: 'ai', text: data.text || sc.script.ai2, int: Boolean(data.interruption) }
    if (reply.int) interruptAt.current = performance.now()
    const next = [...history, reply]
    setMsgs(next)
    if (next.filter((m) => m.who === 'user').length >= 3) {
      const transcript = next.filter((m) => m.who === 'user').map((m) => m.text).join(' ')
      const scored = await requestScore({ text: transcript, durationSec: Math.max(20, transcript.split(/\s+/).length / 2.2), framework: sc.framework })
      setScore(scored)
      const deb = await fetch('/api/debrief', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ transcript, score: scored, scenario: sc.title }) }).then((r) => r.json())
      setDebrief({
        headline: deb.headline || 'You held your ground.',
        note: deb.note || scored.takeaway,
        structure: scored.structure,
        fillers: scored.fillersPerMin,
        recovery: deb.recovery ?? deb.recoverySeconds ?? 2.4,
      })
      completeSession({ kind: 'rehearsal', minutes: sc.mins, transcript, framework: sc.framework, score: scored, prompt: sc.title })
      setStatus('done')
      return
    }
    setStatus('speaking')
    if (voice) await playVoice(reply.text, { lang: sc.country === 'US' ? 'en-US' : 'en-GB', accent: sc.country === 'US' ? 'us' : 'uk' })
    setStatus('await')
    } catch {
      setStatus('await')
      rec.setError('The stakeholder could not reply. Your words are still here. Try that turn again.')
    }
  }

  async function onMic() {
    if (status === 'recording') {
      const take = await rec.stop()
      let text = take.transcript
      try {
        const tr = await transcribeTake(take)
        text = tr.text || take.transcript
      } catch { /* keep the browser transcript */ }
      if (take.blob) setLastAudio(URL.createObjectURL(take.blob))
      const gate = scoreGate(text || '')
      if (!gate.ok) {
        setDraft(text)
        setRepairWhy(text.trim() ? gate.reason : 'Nothing came through. Type the turn, or use a sample answer.')
        setStatus('repair')
        return
      }
      await submit(text)
      return
    }
    setHint(null)
    const ok = await rec.start()
    if (ok) setStatus('recording')
    else {
      setRepairWhy('The microphone is unavailable. Type this turn, or use a sample answer. The conversation stays.')
      setStatus('repair')
    }
  }

  function restart() {
    stopPlayback()
    setMsgs([{ who: 'ai', text: sc.script.ai0 }])
    setStatus('await')
    setHint(null)
    setDebrief(null)
    setScore(null)
    setRecovery(null)
    setLastLoop(null)
    setDraft('')
    setRepairWhy('')
    interruptAt.current = null
  }

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-6xl px-5 lg:px-10 pt-5 pb-6">
        <div className="flex items-center justify-between gap-3">
          <button onClick={() => { stopPlayback(); go('scenarios') }} aria-label="Close rehearsal" className="h-10 w-10 grid place-items-center rounded-full bg-white border border-line hover:bg-sand"><X size={18} /></button>
          <div className="text-center min-w-0"><div className="text-xs font-bold text-ink-mute uppercase tracking-wider">Rehearsal</div><div className="font-semibold truncate">{sc.title}</div></div>
          <button onClick={() => { setVoice(!voice); if (voice) stopPlayback(); else void speakIf(msgs[msgs.length - 1]?.text || '') }} className={cx('h-10 px-3 rounded-full border flex items-center gap-1.5 text-sm font-semibold', voice ? 'bg-ink text-cream border-ink' : 'bg-white border-line')} aria-pressed={voice}>{voice ? <Volume2 size={16} /> : <VolumeX size={16} />}<span className="hidden sm:inline">{voice ? 'Voice on' : 'Voice off'}</span></button>
        </div>

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-5 items-start">
          <div className="space-y-4 lg:sticky lg:top-5">
            <Card className="p-5 sm:p-6">
              <div className="flex lg:flex-col items-center lg:text-center gap-4">
                <div className="sm:hidden"><Avatar name={sc.who} speaking={status === 'speaking'} size={72} /></div>
                <div className="hidden sm:block"><Avatar name={sc.who} speaking={status === 'speaking'} size={112} /></div>
                <div>
                  <div className="display text-2xl font-semibold leading-tight">{sc.who}</div>
                  <div className="text-sm text-ink-soft">{sc.role}</div>
                  <div className="mt-2 flex lg:justify-center flex-wrap gap-1.5"><CodePill code={sc.country} /><Chip tone="sand">{sc.city}</Chip><Chip tone="iris">{sc.accent}</Chip></div>
                </div>
              </div>
              <div className="mt-4 hidden sm:grid grid-cols-2 gap-2 text-sm">
                <div className="rounded-2xl bg-cream p-3"><div className="text-[11px] font-bold text-ink-mute uppercase">Tone</div><div className="font-semibold leading-tight mt-0.5">{sc.tone}</div></div>
                <div className="rounded-2xl bg-cream p-3"><div className="text-[11px] font-bold text-ink-mute uppercase">Stakes</div><div className="font-semibold mt-0.5">{sc.stakes}</div></div>
              </div>
            </Card>
            <Card className="p-5">
              <div className="text-xs font-bold text-ink-mute uppercase tracking-wider mb-2">If they cut in</div>
              <ul className="space-y-2">{RECOVERY_PHRASES.map((p) => <li key={p.when} className="text-sm"><b>{p.when}.</b> {p.line}</li>)}</ul>
            </Card>
            <Card className="p-5 hidden sm:block">
              <div className="text-xs font-bold text-ink-mute uppercase tracking-wider mb-3">Difficulty dials</div>
              <div className="space-y-3">{(Object.keys(dials) as (keyof typeof dials)[]).map((k) => (
                <div key={k}><div className="flex justify-between text-sm font-semibold mb-1.5"><span>{k}</span><span className="text-ink-mute text-xs">{dialLabels[dials[k] - 1]}</span></div>
                  <div className="flex gap-1.5" role="group" aria-label={k}>{[1, 2, 3].map((n) => <button key={n} type="button" aria-label={`${k} ${dialLabels[n - 1]}`} onClick={() => setDials({ ...dials, [k]: n })} className="flex-1 h-2.5 rounded-full" style={{ background: n <= dials[k] ? ['#1FA67A', '#FFB938', '#F4623A'][dials[k] - 1] : '#F1E7D6' }} />)}</div></div>))}</div>
            </Card>
          </div>

          <Card className="flex flex-col h-[calc(100svh-168px)] min-h-[420px] lg:h-[calc(100vh-140px)] overflow-hidden">
            <div className="px-5 py-3 border-b border-line flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2"><Chip tone="iris">{fw.name}</Chip><span className="text-xs text-ink-mute font-semibold">Level <Dots n={sc.level} /></span></div>
              <div className="text-xs font-semibold text-ink-mute">Turn {Math.min(userTurns + 1, 3)} of 3 · thread kept</div>
            </div>
            <div className="shrink-0 border-b border-line bg-white px-5 py-3">
              <p className="text-xs leading-5 text-ink-mute">{recognitionNotice(rec.onDevice)}</p>
            </div>
            <div
              ref={scroller}
              className="min-h-0 flex-1 space-y-3 overflow-y-auto px-5 pb-5 pt-4 no-scrollbar"
              style={{ maskImage: 'linear-gradient(to bottom, transparent 0, #000 14px)', WebkitMaskImage: 'linear-gradient(to bottom, transparent 0, #000 14px)' }}
              aria-live="polite"
            >
              {msgs.map((t, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className={cx('max-w-[88%] sm:max-w-[78%]', t.who === 'user' && 'ml-auto')}>
                  {t.int && <div className="flex items-center gap-1.5 text-xs font-bold text-coral-dark mb-1"><AlertTriangle size={13} /> Interruption</div>}
                  <div className={cx('rounded-3xl px-5 py-3.5 text-[16px] leading-relaxed', t.who === 'ai' ? (t.int ? 'bg-coral-soft text-coral-dark font-medium rounded-bl-md' : 'bg-cream rounded-bl-md') : 'bg-ink text-cream rounded-br-md')}>{t.text}</div>
                </motion.div>
              ))}
              {status === 'thinking' && <div className="text-sm font-semibold text-ink-mute"> {sc.who.split(' ')[0]} is thinking…</div>}
              <AnimatePresence>{hint && status !== 'done' && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border-2 border-dashed border-sun bg-sun-soft p-3.5 flex gap-2.5 text-sm"><Lightbulb size={17} className="text-sun shrink-0 mt-0.5" /><div><b>Coach hint:</b> {hint}</div></motion.div>
              )}</AnimatePresence>
              {lastLoop && status !== 'repair' && (
                <SayItBetter transcript={lastLoop.text} rewrite={lastLoop.rewrite} reason={lastLoop.reason} before={lastLoop.before} after={lastLoop.after} audioUrl={lastAudio} onAgain={() => { setStatus('await') }} />
              )}
              {lastLoop && <PhraseUpgrades transcript={lastLoop.text} onRespeak={() => setStatus('await')} />}
              {recovery && (
                <div className="rounded-2xl border border-line bg-white p-4" role="status">
                  <div className="font-bold">Hold the floor</div>
                  <ul className="mt-2 space-y-1 text-sm">{recovery.signals.map((s) => <li key={s.id}><span className={s.ok ? 'text-mint font-bold' : 'text-coral-dark font-bold'}>{s.ok ? 'Yes' : 'Not yet'}</span> · {s.label}. {s.note}</li>)}</ul>
                </div>
              )}
              {rec.error && <div role="alert" className="rounded-2xl bg-coral-soft text-coral-dark px-4 py-3 text-sm font-semibold">{rec.error}</div>}
            </div>
            <div className="shrink-0 border-t border-line bg-white p-4">
              {(status === 'await' || status === 'recording') && (
                <div className="flex flex-col items-center gap-2">
                  {status === 'recording' ? (
                    <div className="w-full"><div className="flex items-center gap-4 w-full"><button type="button" onClick={() => void onMic()} className="h-12 w-12 rounded-full bg-ink text-white grid place-items-center" aria-label="Stop and send"><Square size={18} fill="currentColor" /></button><div className="flex-1"><Waveform active bars={40} height={44} levels={rec.levels} /></div><span className="text-sm font-bold text-coral-dark">Recording</span></div><LiveStrip text={rec.live} elapsed={rec.seconds} active /></div>
                  ) : (
                    <>
                      <button type="button" onClick={() => void onMic()} className="relative h-[72px] w-[72px] rounded-full bg-coral text-white grid place-items-center shadow-coral" aria-label="Record your answer"><span className="absolute inset-0 rounded-full bg-coral animate-ping2" /><Mic size={30} className="relative" /></button>
                      <div className="text-sm font-semibold text-ink-soft">Your turn. Tap to answer.</div>
                      <div className="flex flex-wrap justify-center gap-x-4 gap-y-1">
                        <button type="button" className="text-xs font-semibold text-ink-mute underline" onClick={() => { setRepairWhy('Type this turn. The conversation stays.'); setStatus('repair') }}>Type this turn</button>
                        {scriptedUser[userTurns] && <button type="button" className="text-xs font-semibold text-ink-mute underline" onClick={() => void submit(scriptedUser[userTurns])}>Use a sample answer</button>}
                      </div>
                    </>
                  )}
                </div>
              )}
              {status === 'repair' && (
                <div className="space-y-3" role="status">
                  <p className="text-sm font-semibold text-ink">{repairWhy || 'That didn’t come through clearly. Type this turn, or use a sample answer. The conversation stays.'}</p>
                  <label className="sr-only" htmlFor="repair-turn">Type this turn</label>
                  <textarea id="repair-turn" value={draft} onChange={(e) => setDraft(e.target.value)} rows={3} className="w-full rounded-2xl border-2 border-line p-3 outline-none focus:border-coral" placeholder="Type what you meant" />
                  <div className="flex flex-wrap gap-2">
                    <Btn onClick={() => void submit(draft)}>Send what I typed</Btn>
                    {scriptedUser[userTurns] && <Btn variant="white" onClick={() => void submit(scriptedUser[userTurns])}>Use a sample answer</Btn>}
                  </div>
                </div>
              )}
              {status === 'speaking' && <div className="flex items-center gap-4"><div className="h-12 w-12 rounded-full bg-iris-soft text-iris grid place-items-center"><Volume2 size={20} /></div><div className="flex-1"><Waveform active bars={40} height={44} color="#5B4BF0" /></div><span className="text-sm font-bold text-iris">{sc.who.split(' ')[0]} speaking</span></div>}
              {status === 'thinking' && <div className="text-center text-sm font-semibold text-ink-soft">Scoring the turn…</div>}
              {status === 'done' && <div className="text-center text-sm font-semibold text-ink-soft">Rehearsal complete</div>}
            </div>
          </Card>
        </div>
      </div>

      <AnimatePresence>{status === 'done' && debrief && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-50 bg-ink/60 backdrop-blur-sm grid place-items-center p-4" role="dialog" aria-label="Rehearsal debrief">
          <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-full max-w-lg rounded-[32px] bg-cream p-6 sm:p-8 max-h-[92vh] overflow-y-auto">
            <div className="h-14 w-14 rounded-full bg-mint text-white grid place-items-center"><Check size={28} strokeWidth={3.5} /></div>
            <h2 className="display text-3xl sm:text-4xl font-semibold mt-4">{debrief.headline}</h2>
            <p className="text-ink-soft mt-1">{debrief.note}</p>
            <div className="mt-5 grid grid-cols-3 gap-2 text-center">
              {[['Structure', debrief.structure, ''], ['Fillers', debrief.fillers, '/min'], ['Recovery', debrief.recovery, 's']].map(([l, v, u]) => <div key={l as string} className="rounded-2xl bg-white border border-line p-3"><div className="text-2xl font-bold"><CountUp to={Number(v)} decimals={Number(v) % 1 ? 1 : 0} /><span className="text-xs text-ink-mute font-medium">{u}</span></div><div className="text-[11px] text-ink-mute font-semibold uppercase">{l}</div></div>)}
            </div>
            {score && <p className="mt-3 text-xs text-ink-mute">Pace {score.pace} WPM is a delivery signal from the transcript. Clarity is how easy the wording is to follow, not an accent score.</p>}
            <div className="mt-5 flex flex-wrap gap-2.5"><Btn variant="white" onClick={restart}><RotateCcw size={15} /> Try again</Btn><Btn onClick={() => go('progress')}>See progress <ArrowRight size={15} /></Btn></div>
          </motion.div>
        </motion.div>)}</AnimatePresence>
    </div>
  )
}
