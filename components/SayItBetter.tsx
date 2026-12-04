'use client'

import { useEffect, useState } from 'react'
import { Btn } from '@/components/ui'
import { liveSignals } from '@/lib/live-signals'
import type { LoopSnapshot } from '@/lib/loops'
import { phraseUpgrades } from '@/lib/phrases'
import { speak } from '@/lib/speech'

export function LiveStrip({ text, elapsed, active }: { text: string; elapsed: number; active: boolean }) {
  const [quiet, setQuiet] = useState(0)
  const [last, setLast] = useState(text)
  useEffect(() => {
    if (text !== last) {
      setLast(text)
      setQuiet(0)
      return
    }
    if (!active) return
    const t = window.setInterval(() => setQuiet((q) => q + 0.4), 400)
    return () => window.clearInterval(t)
  }, [text, last, active])
  const s = liveSignals(text, elapsed, quiet)
  if (!active) return null
  return (
    <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold" aria-live="polite" aria-label="Live delivery signals">
      <span className="rounded-full bg-coral-soft text-coral-dark px-3 h-8 inline-flex items-center">Fillers {s.fillers}</span>
      <span className="rounded-full bg-sand text-ink px-3 h-8 inline-flex items-center">{s.wpm || '–'} WPM</span>
      <span className={`rounded-full px-3 h-8 inline-flex items-center ${s.pause ? 'bg-sun-soft text-[#7A4E00]' : 'bg-sand text-ink-mute'}`}>{s.pause ? 'Pause' : 'Speaking'}</span>
    </div>
  )
}

export function SayItBetter({
  transcript,
  rewrite,
  reason,
  before,
  after,
  audioUrl,
  onAgain,
  onContinue,
  continueLabel = 'Keep going',
}: {
  transcript: string
  rewrite: string
  reason: string
  before: LoopSnapshot
  after?: LoopSnapshot
  audioUrl?: string
  onAgain: () => void
  onContinue?: () => void
  continueLabel?: string
}) {
  return (
    <div className="rounded-[28px] bg-white border border-line shadow-soft p-5 sm:p-6">
      <div className="text-xs font-bold uppercase tracking-[0.14em] text-coral">Say it better</div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {audioUrl ? (
          <audio controls src={audioUrl} className="h-10 max-w-full" aria-label="Replay your recording" />
        ) : (
          <Btn variant="white" size="sm" onClick={() => { if (!speak(transcript)) return }} >Hear the sample</Btn>
        )}
      </div>
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-2xl bg-coral-soft/70 p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-coral-dark">You said</div>
          <p className="mt-1.5 leading-snug">{transcript}</p>
        </div>
        <div className="rounded-2xl bg-mint-soft p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-mint">Say instead</div>
          <p className="mt-1.5 leading-snug font-semibold">{rewrite}</p>
          <p className="mt-2 text-sm text-ink-soft">{reason}</p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2 text-center text-sm">
        {(['pace', 'fillers', 'pauses'] as const).map((k) => (
          <div key={k} className="rounded-2xl bg-cream px-2 py-2">
            <div className="text-[10px] font-bold uppercase text-ink-mute">{k === 'pace' ? 'WPM' : k === 'fillers' ? 'Fillers' : 'Pauses'}</div>
            <div className="font-bold tabular-nums">{before[k]}{after ? <span className="text-mint"> → {after[k]}</span> : null}</div>
          </div>
        ))}
      </div>
      <p className="mt-2 text-[11px] text-ink-mute">Delivery signals from your words and timing. Not a judgement of how you sound.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Btn onClick={onAgain}>Speak it again</Btn>
        {onContinue && <Btn variant="white" onClick={onContinue}>{continueLabel}</Btn>}
      </div>
    </div>
  )
}

export function PhraseUpgrades({ transcript, onRespeak }: { transcript: string; onRespeak: (line: string) => void }) {
  const items = phraseUpgrades(transcript)
  if (!items.length) return null
  return (
    <div className="mt-4 rounded-[28px] border border-line bg-white p-5">
      <div className="font-bold">Phrase upgrades</div>
      <ul className="mt-3 space-y-3">
        {items.map((u) => (
          <li key={u.moment} className="rounded-2xl bg-cream p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-ink-mute">{u.moment}</div>
            <p className="mt-1 text-sm text-ink-soft line-through decoration-coral/50">{u.said}</p>
            <p className="mt-1 font-semibold">{u.instead}</p>
            <p className="mt-1 text-sm text-ink-soft">{u.why}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Btn size="sm" variant="white" onClick={() => { if (!speak(u.instead)) return }}>Hear it</Btn>
              <Btn size="sm" onClick={() => onRespeak(u.instead)}>Speak it again</Btn>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function RefusalCard({ title, reason, onRetry }: { title: string; reason: string; onRetry: () => void }) {
  return (
    <div role="alert" className="rounded-[28px] border border-coral/30 bg-coral-soft p-6">
      <h2 className="display text-3xl font-semibold">{title}</h2>
      <p className="mt-2 text-ink-soft text-lg">{reason}</p>
      <Btn className="mt-5" onClick={onRetry}>Try again</Btn>
    </div>
  )
}
