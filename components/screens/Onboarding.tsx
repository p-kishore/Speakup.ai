'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, Loader2, Mic, Square } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNav } from '@/components/nav'
import { usePractice } from '@/components/practice'
import { transcribeTake, useRecorder } from '@/components/useRecorder'
import { Btn, Chip, Logo, Waveform, cx } from '@/components/ui'
import { recognitionNotice } from '@/lib/recognition'
import { cityFor } from '@/lib/store'
import type { Meeting, Profile } from '@/lib/types'

const roles = ['Consultant', 'Project / Programme Manager', 'Engineer / Tech Lead', 'Product Manager', 'Analyst', 'Sales / Account Manager', 'Operations', 'Other']
const goals = [
  { id: 'fillers', t: 'Cut the fillers', d: 'Less “um”, more silence' },
  { id: 'structure', t: 'Structure my answers', d: 'Answer first, every time' },
  { id: 'push', t: 'Handle pushback', d: 'Stay calm when interrupted' },
  { id: 'accent', t: 'Understand accents', d: 'Follow fast, varied English' },
  { id: 'pace', t: 'Control my pace', d: 'Slow down on what matters' },
  { id: 'exec', t: 'Sound executive-ready', d: 'Concise, credible, direct' },
]
const countries = ['UK', 'US', 'DE', 'JP', 'SG', 'AU', 'AE', 'FR', 'IN']

const blankMeetings = (): Meeting[] => [
  { id: 'm1', name: 'Weekly steering committee', who: '', title: '', country: 'UK', city: 'London', purpose: '', cadence: 'Thursdays' },
  { id: 'm2', name: 'Client status call', who: '', title: '', country: 'US', city: 'Chicago', purpose: '', cadence: 'Tuesdays' },
  { id: 'm3', name: 'Delivery sync', who: '', title: '', country: 'DE', city: 'Berlin', purpose: '', cadence: 'Daily' },
]

export default function Onboarding() {
  const { go } = useNav()
  const { startFresh } = usePractice()
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [role, setRole] = useState('Consultant')
  const [picked, setPicked] = useState<string[]>(['structure', 'fillers', 'accent'])
  const [ms, setMs] = useState<Meeting[]>(blankMeetings)
  const [time, setTime] = useState('Morning')
  const [baseline, setBaseline] = useState<string>('')
  const steps = ['Your role', 'Your 3 meetings', 'Your goals', 'Baseline', 'Your plan']
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= 3 ? p : [...p, id]))

  const profile: Profile = {
    name: name.trim() || 'there',
    full: name.trim() || 'New member',
    role,
    company: '',
    practiceTime: time,
    goals: picked,
    grammarEnabled: true,
    onboarded: true,
  }

  return (
    <div className="min-h-screen flex flex-col">
      <div className="mx-auto w-full max-w-3xl px-5 pt-6 flex items-center justify-between">
        <button onClick={() => go('landing')} aria-label="Speakup home"><Logo /></button>
        <button onClick={() => go('home')} className="shrink-0 whitespace-nowrap text-sm font-semibold text-ink-mute hover:text-ink min-h-11 px-2">Skip for demo</button>
      </div>
      <div className="mx-auto w-full max-w-3xl px-5 mt-6">
        <div className="flex gap-2">{steps.map((s, i) => <div key={s} className="flex-1"><div className="h-1.5 rounded-full bg-sand overflow-hidden"><motion.div className="h-full bg-coral rounded-full" animate={{ width: i <= step ? '100%' : '0%' }} transition={{ duration: 0.5 }} /></div>
          <div className={cx('mt-2 text-xs font-semibold hidden sm:block', i === step ? 'text-ink' : 'text-ink-mute')}>{s}</div></div>)}</div>
      </div>

      <div className="mx-auto w-full max-w-3xl px-5 flex-1 py-8 sm:py-12">
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.3 }}>
            {step === 0 && (
              <div>
                <h1 className="display text-4xl sm:text-5xl font-semibold">What should we call you?</h1>
                <p className="text-ink-soft mt-3 text-lg">We build practice around situations, not job titles. This helps us pick the right language.</p>
                <label className="block mt-6 text-sm font-bold" htmlFor="name">Your name</label>
                <input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Asha" className="mt-2 w-full rounded-2xl border-2 border-line bg-white px-4 h-12 text-lg outline-none focus:border-coral" />
                <div className="mt-6 grid grid-cols-2 gap-3">
                  {roles.map((r) => (
                    <motion.button key={r} type="button" whileTap={{ scale: 0.97 }} onClick={() => setRole(r)} className={cx('relative text-left rounded-2xl border-2 px-5 py-4 font-semibold transition-colors', role === r ? 'border-coral bg-coral-soft' : 'border-line bg-white hover:border-ink/20')}>
                      {r}{role === r && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute right-3 top-3 h-5 w-5 rounded-full bg-coral text-white grid place-items-center"><Check size={12} strokeWidth={4} /></motion.span>}
                    </motion.button>
                  ))}
                </div>
              </div>
            )}
            {step === 1 && (
              <div>
                <h1 className="display text-4xl sm:text-5xl font-semibold">Your three recurring meetings.</h1>
                <p className="text-ink-soft mt-3 text-lg">Who is on the other side, which country, and what the meeting is for. We rehearse those rooms.</p>
                <div className="mt-8 space-y-4">
                  {ms.map((m, i) => (
                    <motion.div key={m.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="rounded-3xl bg-white border border-line shadow-soft p-5">
                      <div className="flex items-center gap-3 mb-3"><span className="h-8 w-8 rounded-full bg-ink text-cream grid place-items-center text-sm font-bold">{i + 1}</span>
                        <input aria-label={`Meeting ${i + 1} name`} value={m.name} onChange={(e) => setMs(ms.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} className="flex-1 font-semibold text-lg bg-transparent outline-none border-b-2 border-transparent focus:border-coral" /></div>
                      <input aria-label={`Who is in meeting ${i + 1}`} value={m.who} onChange={(e) => setMs(ms.map((x, j) => (j === i ? { ...x, who: e.target.value, title: e.target.value } : x)))} placeholder="Who, and their role" className="w-full rounded-xl bg-cream px-4 h-11 outline-none focus:ring-2 ring-coral/40" />
                      <input aria-label={`Purpose of meeting ${i + 1}`} value={m.purpose} onChange={(e) => setMs(ms.map((x, j) => (j === i ? { ...x, purpose: e.target.value } : x)))} placeholder="Purpose — the decision this room makes" className="mt-2 w-full rounded-xl bg-cream px-4 h-11 outline-none focus:ring-2 ring-coral/40" />
                      <div className="mt-3 flex flex-wrap gap-1.5">{countries.map((c) => <button type="button" key={c} onClick={() => setMs(ms.map((x, j) => (j === i ? { ...x, country: c, city: cityFor(c) } : x)))} className={cx('rounded-full px-3 py-1 text-xs font-bold transition-colors', m.country === c ? 'bg-ink text-cream' : 'bg-sand text-ink-soft hover:bg-[#ECDFCB]')}>{c}</button>)}</div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
            {step === 2 && (
              <div>
                <h1 className="display text-4xl sm:text-5xl font-semibold">What would feel like a win?</h1>
                <p className="text-ink-soft mt-3 text-lg">Pick up to three. Your first two weeks will lean on these.</p>
                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {goals.map((g) => { const on = picked.includes(g.id); return (
                    <motion.button type="button" key={g.id} whileTap={{ scale: 0.97 }} onClick={() => toggle(g.id)} className={cx('text-left rounded-2xl border-2 p-5 transition-colors', on ? 'border-coral bg-coral-soft' : 'border-line bg-white hover:border-ink/20')}>
                      <div className="flex items-center justify-between"><span className="font-semibold text-lg">{g.t}</span><span className={cx('h-6 w-6 rounded-full border-2 grid place-items-center', on ? 'bg-coral border-coral text-white' : 'border-line')}>{on && <Check size={13} strokeWidth={4} />}</span></div>
                      <p className="text-ink-soft text-sm mt-1">{g.d}</p></motion.button>) })}
                </div>
                <div className="mt-8"><div className="text-sm font-semibold mb-2">When will you practise?</div>
                  <div className="flex gap-2 flex-wrap">{['Morning', 'Lunch', 'Before my first meeting', 'Evening'].map((t) => <button type="button" key={t} onClick={() => setTime(t)} className={cx('rounded-full px-4 h-10 text-sm font-semibold', time === t ? 'bg-ink text-cream' : 'bg-white border border-line')}>{t}</button>)}</div></div>
              </div>
            )}
            {step === 3 && <Baseline onText={setBaseline} />}
            {step === 4 && <Plan role={role} goals={picked} onDone={() => { startFresh(profile, ms, baseline ? { kind: 'baseline', minutes: 1, transcript: baseline, prompt: 'Baseline introduction' } : undefined); go('home') }} />}
          </motion.div>
        </AnimatePresence>
      </div>

      {step < 4 && (
        <div className="sticky bottom-0 bg-cream/90 backdrop-blur border-t border-line">
          <div className="mx-auto max-w-3xl px-5 py-4 flex items-center justify-between">
            <Btn variant="ghost" onClick={() => (step === 0 ? go('landing') : setStep(step - 1))}><ArrowLeft size={16} /> Back</Btn>
            <Btn onClick={() => setStep(step + 1)}>{step === 3 ? 'Build my plan' : 'Continue'} <ArrowRight size={16} /></Btn>
          </div>
        </div>
      )}
    </div>
  )
}

function Baseline({ onText }: { onText: (t: string) => void }) {
  const rec = useRecorder()
  const [note, setNote] = useState('A short baseline, so later weeks have something to compare.')
  const [typed, setTyped] = useState('')
  async function toggle() {
    if (rec.phase === 'recording') {
      const take = await rec.stop()
      const tr = await transcribeTake(take)
      const heard = (tr.text || take.transcript || '').trim()
      onText(heard)
      setNote(heard ? 'Baseline captured. You can re-record, or continue.' : 'We didn’t catch words. Type a line below, or continue and record in today’s session.')
      return
    }
    const ok = await rec.start()
    if (!ok) setNote('The microphone is unavailable. Type a line below, or continue without a baseline.')
  }
  return (
    <div>
      <h1 className="display text-4xl sm:text-5xl font-semibold">A 30-second baseline.</h1>
      <p className="text-ink-soft mt-3 text-lg">Introduce the work you do, and the one thing you want to get better at. We’ll keep this to compare with later takes.</p>
      <div className="mt-8 rounded-[28px] bg-white border border-line shadow-soft p-6 text-center">
        <Waveform active={rec.phase === 'recording'} levels={rec.levels} bars={36} height={64} />
        <button type="button" onClick={() => void toggle()} className={cx('mx-auto mt-4 h-16 w-16 rounded-full grid place-items-center text-white shadow-coral', rec.phase === 'recording' ? 'bg-ink' : 'bg-coral')} aria-label={rec.phase === 'recording' ? 'Stop baseline' : 'Record baseline'}>
          {rec.phase === 'recording' ? <Square size={22} fill="currentColor" /> : <Mic size={26} />}
        </button>
        <p className="mt-3 text-sm font-semibold text-ink-soft" role="status">{rec.error || (rec.phase === 'recording' ? `Recording · ${rec.seconds}s` : note)}</p>
        {rec.live && <p className="mt-3 text-left text-[15px] leading-relaxed">{rec.live}</p>}
        <p className="mt-3 text-xs text-ink-mute">{recognitionNotice(rec.onDevice)}</p>
        <label className="mt-4 block text-left text-sm font-semibold" htmlFor="baseline-type">Or type it</label>
        <textarea id="baseline-type" value={typed} onChange={(e) => { setTyped(e.target.value); onText(e.target.value.trim()) }} rows={3} className="mt-2 w-full rounded-2xl border-2 border-line p-3 text-left outline-none focus:border-coral" placeholder="I lead the migration, and I want my first sentence to carry the decision." />
      </div>
    </div>
  )
}

function Plan({ role, goals: g, onDone }: { role: string; goals: string[]; onDone: () => void }) {
  const lines = ['Reading your three meetings', 'Choosing frameworks for your goals', 'Personalising scenarios with your stakeholders', 'Saving your baseline']
  const [n, setN] = useState(0)
  useEffect(() => { const total = lines.length; const t = setInterval(() => setN((x) => Math.min(x + 1, total)), 700); return () => clearInterval(t) }, [lines.length])
  const done = n >= lines.length
  return (
    <div className="text-center pt-4">
      <h1 className="display text-4xl sm:text-5xl font-semibold">{done ? 'Your plan is ready.' : 'Building your plan…'}</h1>
      <div className="mt-8 mx-auto max-w-md space-y-3 text-left">
        {lines.map((l, i) => (
          <motion.div key={l} initial={{ opacity: 0, x: -10 }} animate={{ opacity: i <= n ? 1 : 0.25, x: 0 }} className="flex items-center gap-3 rounded-2xl bg-white border border-line px-4 py-3">
            {i < n ? <span className="h-6 w-6 rounded-full bg-mint text-white grid place-items-center"><Check size={14} strokeWidth={4} /></span> : <Loader2 size={22} className={cx('text-coral', i === n && 'animate-spin')} />}
            <span className="font-medium">{l}</span></motion.div>
        ))}
      </div>
      {done && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-8 mx-auto max-w-md rounded-[28px] bg-ink text-cream p-6 text-left shadow-pop">
          <Chip tone="coral">Week 1 focus</Chip>
          <p className="display text-2xl mt-3 font-semibold">Answer first, then silence over fillers.</p>
          <p className="text-cream/80 text-sm mt-2">For a {role.toLowerCase()} with {g.length || 'a few'} goals. Ten minutes: hear yourself back, get one clearer line, and only a real answer is scored. Tomorrow’s plan follows what was hard. You will also read a fact back, shape an update for the room, and rehearse the question they will ask.</p>
          <Btn className="w-full mt-5" size="lg" onClick={onDone}>Go to my dashboard <ArrowRight size={18} /></Btn>
        </motion.div>
      )}
    </div>
  )
}
