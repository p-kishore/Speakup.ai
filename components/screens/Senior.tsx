'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDown, ArrowRight, Check, Loader2, Mail, Mic, PenLine, Sparkles, Volume2, Wand2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNav } from '@/components/nav'
import SubTabs from '@/components/SubTabs'
import { Btn, Card, Chip, Rise, Stagger, cx, toneBg } from '@/components/ui'
import type { Tone } from '@/lib/types'
import { emailSample, rewrites, spokenBeats } from '@/data/data2'
import { beatsForEmail } from '@/lib/demo-ai'
import { speak } from '@/lib/speech'

const HEDGES = /\b(basically|actually|just|kind of|sort of|i think|i feel like|maybe|slightly|a little bit|if that'?s okay|so)\b[,]?\s*/gi
function localRewrite(t: string) {
  let s = t.replace(HEDGES, '').replace(/kindly do the needful/gi, 'could you action this').replace(/revert( back)?/gi, 'get back to you').replace(/at the earliest/gi, 'by Thursday').replace(/prepone/gi, 'move earlier').replace(/\s+/g, ' ').trim()
  s = s.charAt(0).toUpperCase() + s.slice(1)
  return s
}

function SentenceMode() {
  const { go } = useNav()
  const [sel, setSel] = useState(rewrites[0].id)
  const preset = rewrites.find((r) => r.id === sel)
  const [text, setText] = useState(rewrites[0].before)
  const [phase, setPhase] = useState<'idle' | 'think' | 'done'>('idle')
  const [remote, setRemote] = useState<{ after: string; changes: { k: string; tone: Tone }[] } | null>(null)
  useEffect(() => {
    if (phase !== 'think') return
    let cancel = false
    void fetch('/api/rewrite', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, mode: 'sentence' }) })
      .then((r) => r.json())
      .then((data) => { if (!cancel && data?.after) setRemote({ after: data.after, changes: data.changes || [] }) })
      .catch(() => {})
      .finally(() => { if (!cancel) setPhase('done') })
    return () => { cancel = true }
  }, [phase, text])
  const custom = !preset || text !== preset.before
  const after = remote?.after || (custom ? localRewrite(text) : preset!.after)
  const changes = remote?.changes?.length ? remote.changes : custom ? [{ k: 'Hedges removed', tone: 'iris' as const }, { k: 'Add a date and an ask', tone: 'sun' as const }] : preset!.changes
  return (
    <>
      <div className="flex gap-2 flex-wrap">{rewrites.map((r) => <button key={r.id} onClick={() => { setSel(r.id); setText(r.before); setPhase('idle') }} className={cx('rounded-full px-4 h-9 text-sm font-semibold', sel === r.id && !custom ? 'bg-ink text-cream' : 'bg-white border border-line text-ink-soft')}>{r.label}</button>)}</div>
      <Card className="mt-4 p-5 sm:p-6">
        <div className="text-[11px] font-bold uppercase tracking-wider text-ink-mute flex items-center gap-1.5"><PenLine size={12} /> What you’d normally say</div>
        <textarea value={text} onChange={(e) => { setText(e.target.value); setPhase('idle'); setRemote(null) }} rows={3} aria-label="What you would normally say" className="mt-2 w-full resize-none rounded-2xl border-2 border-line bg-cream/60 p-4 text-[17px] leading-relaxed outline-none focus:border-coral" />
        <div className="mt-3 flex items-center justify-between gap-3 flex-wrap"><span className="text-xs font-semibold text-ink-mute">{text.split(/\s+/).filter(Boolean).length} words</span>
          <Btn onClick={() => setPhase('think')}><Wand2 size={16} /> Make it senior</Btn></div>
      </Card>
      <div className="flex justify-center my-3"><motion.div animate={phase === 'think' ? { y: [0, 6, 0] } : {}} transition={{ repeat: Infinity, duration: 0.8 }} className="h-10 w-10 rounded-full bg-white border border-line grid place-items-center text-coral"><ArrowDown size={18} /></motion.div></div>
      <AnimatePresence mode="wait">
        {phase === 'think' && <motion.div key="t" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="rounded-[28px] border-2 border-dashed border-line p-6 flex items-center justify-center gap-3 text-ink-soft font-semibold"><Loader2 className="animate-spin text-coral" /> Moving the answer up, cutting hedges…</motion.div>}
        {phase === 'done' && (
          <motion.div key="d" initial={{ opacity: 0, y: 16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="rounded-[32px] bg-ink text-cream p-6 sm:p-7 relative overflow-hidden grain">
            <motion.div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-coral/45 blur-3xl" animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 6, repeat: Infinity }} />
            <div className="relative"><div className="text-[11px] font-bold uppercase tracking-wider text-coral flex items-center gap-1.5"><Sparkles size={12} /> Senior version</div>
              <p className="display text-2xl sm:text-[28px] leading-snug mt-2">“{after}”</p>
              <div className="mt-4 flex flex-wrap gap-2">{changes.map((c, i) => <motion.span key={c.k} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.25 + i * 0.08 }} className={cx('rounded-full px-3 py-1 text-xs font-bold', toneBg[c.tone])}><Check size={11} strokeWidth={3} className="inline -mt-0.5 mr-1" />{c.k}</motion.span>)}</div>
              <div className="mt-5 flex items-center gap-4 text-sm text-cream/70 flex-wrap"><span><b className="text-white">{text.split(/\s+/).filter(Boolean).length}</b> → <b className="text-white">{after.split(/\s+/).filter(Boolean).length}</b> words</span><span className="h-1 w-1 rounded-full bg-cream/40" /><span>Answer in sentence 1</span></div>
              <div className="mt-5 flex gap-3 flex-wrap"><Btn onClick={() => go('session')}><Mic size={16} /> Say it out loud</Btn><Btn variant="soft" onClick={() => speak(after)}><Volume2 size={16} /> Hear it</Btn></div></div>
          </motion.div>)}
      </AnimatePresence>
    </>
  )
}

function EmailMode() {
  const { go } = useNav()
  const [email, setEmail] = useState(emailSample)
  const [phase, setPhase] = useState<'idle' | 'think' | 'done'>('idle')
  const [beats, setBeats] = useState(spokenBeats)
  useEffect(() => {
    if (phase !== 'think') return
    let cancel = false
    void fetch('/api/rewrite', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: email, mode: 'email' }) })
      .then((r) => r.json())
      .then((data) => {
        if (cancel) return
        setBeats(Array.isArray(data?.beats) && data.beats.length ? data.beats : beatsForEmail(email))
      })
      .catch(() => { if (!cancel) setBeats(beatsForEmail(email)) })
      .finally(() => { if (!cancel) setPhase('done') })
    return () => { cancel = true }
  }, [phase, email])
  const render = (t: string) => t.split(/(\*\*[^*]+\*\*|\/)/).map((p, i) => p === '/' ? <span key={i} className="text-coral font-bold mx-1">/</span> : p.startsWith('**') ? <b key={i} className="text-white underline decoration-coral decoration-2 underline-offset-4">{p.slice(2, -2)}</b> : <span key={i}>{p}</span>)
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
      <Card className="p-5 sm:p-6">
        <div className="text-[11px] font-bold uppercase tracking-wider text-ink-mute flex items-center gap-1.5"><Mail size={12} /> Paste the email you’d send</div>
        <textarea value={email} onChange={(e) => { setEmail(e.target.value); setPhase('idle') }} rows={11} className="mt-2 w-full resize-none rounded-2xl border-2 border-line bg-cream/60 p-4 text-sm leading-relaxed outline-none focus:border-coral" />
        <div className="mt-3 flex items-center justify-between gap-3 flex-wrap"><span className="text-xs font-semibold text-ink-mute">{email.split(/\s+/).filter(Boolean).length} words · about {Math.max(8, Math.round(email.split(/\s+/).filter(Boolean).length / 2.3))} s to read aloud</span><Btn onClick={() => setPhase('think')}><Wand2 size={16} /> Turn into speech</Btn></div>
      </Card>
      <AnimatePresence mode="wait">
        {phase === 'idle' && <motion.div key="i" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="rounded-[28px] border-2 border-dashed border-line p-8 text-center text-ink-soft"><Mic className="mx-auto text-coral" /><p className="mt-2 font-semibold">Emails are written for the eye. We rebuild yours for the ear: shorter sentences, the ask up front, and marks for where to pause.</p></motion.div>}
        {phase === 'think' && <motion.div key="t" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="rounded-[28px] border-2 border-dashed border-line p-8 flex items-center justify-center gap-3 text-ink-soft font-semibold"><Loader2 className="animate-spin text-coral" /> Cutting “please find below”…</motion.div>}
        {phase === 'done' && (
          <motion.div key="d" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="rounded-[32px] bg-ink text-cream p-6 sm:p-7 relative overflow-hidden">
            <div className="absolute -left-10 -bottom-12 h-44 w-44 rounded-full bg-iris/40 blur-3xl" />
            <div className="relative flex items-center justify-between flex-wrap gap-2"><Chip tone="coral"><Mic size={12} /> Spoken version · {Math.max(8, Math.round(beats.map((b) => b.t).join(' ').split(/\s+/).filter(Boolean).length / 2.3))} s</Chip><span className="text-xs text-cream/60">/ = pause · underline = stress</span></div>
            <div className="relative mt-4 space-y-4">{beats.map((b, i) => (
              <motion.div key={b.k} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.15 }}>
                <div className="text-[11px] font-bold uppercase tracking-wider text-cream/50">{i + 1} · {b.k}</div>
                <p className="text-lg leading-relaxed mt-1">{render(b.t)}</p></motion.div>))}</div>
            <div className="relative mt-6 flex gap-3 flex-wrap"><Btn onClick={() => go('rehearsal', { scenario: 's1' })}>Practise saying it <ArrowRight size={16} /></Btn><Btn variant="soft" onClick={() => speak(beats.map((b) => b.t.replace(/\*\*|\//g, '')).join(' '))}><Volume2 size={16} /> Hear it</Btn></div>
          </motion.div>)}
      </AnimatePresence>
    </div>
  )
}

export default function Senior() {
  const { go, params } = useNav()
  const mode = params.mode === 'email' ? 'email' : 'sentence'
  return (
    <Stagger className="mx-auto max-w-5xl px-5 lg:px-10 pt-6 lg:pt-10">
      <Rise><SubTabs group="learn" /></Rise>
      <Rise><Chip tone="coral"><Wand2 size={12} /> Say it senior</Chip>
        <h1 className="display text-4xl sm:text-5xl font-semibold mt-3 leading-[1.05]">Same point. <span className="italic text-coral">Senior</span> delivery.</h1>
        <p className="text-ink-soft text-lg mt-2 max-w-2xl">Type what you’d normally say, or paste an email. Get a version that leads with the answer, drops the hedges and ends with a clear ask. Then say it out loud.</p></Rise>
      <Rise className="mt-6"><div className="inline-flex rounded-full bg-sand/70 p-1">
        {[['sentence', 'A sentence', PenLine], ['email', 'Email → spoken', Mail]].map(([id, l, I]) => {
          const Icon = I as typeof Mail; const active = mode === id
          return <button key={id as string} onClick={() => go('senior', id === 'email' ? { mode: 'email' } : {})} className={cx('relative h-10 px-4 rounded-full text-sm font-semibold flex items-center gap-2', active ? 'text-ink' : 'text-ink-soft')}>
            {active && <motion.span layoutId="senior-mode" className="absolute inset-0 rounded-full bg-white shadow-soft" />}<Icon size={15} className="relative" /><span className="relative">{l as string}</span></button>
        })}
      </div></Rise>
      <Rise className="mt-5">{mode === 'email' ? <EmailMode /> : <SentenceMode />}</Rise>
      <div className="h-6" />
    </Stagger>
  )
}
