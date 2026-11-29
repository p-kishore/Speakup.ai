'use client'

import { motion } from 'framer-motion'
import { ArrowRight, Mic, Pause, Play, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { useNav } from '@/components/nav'
import SubTabs from '@/components/SubTabs'
import { Btn, Card, Chip, Rise, Stagger, Waveform, cx } from '@/components/ui'
import { compareClips as C } from '@/data/data2'
import { speak, stopSpeak } from '@/lib/speech'

function Transcript({ text, fillers }: { text: string; fillers: string[] }) {
  const words = text.split(' ')
  return <p className="leading-relaxed">{words.map((w, i) => { const f = fillers.some((x) => w.toLowerCase().replace(/[^a-z]/g, '') === x.replace(/[^a-z]/g, '')); return <span key={i} className={cx(f && 'rounded bg-coral-soft text-coral-dark px-1 line-through decoration-coral/60')}>{w} </span> })}</p>
}

function Clip({ side, playing, onPlay }: { side: 'before' | 'after'; playing: boolean; onPlay: () => void }) {
  const c = C[side]
  const after = side === 'after'
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: after ? 0.15 : 0 }}
      className={cx('rounded-[32px] p-5 sm:p-6 h-full flex flex-col', after ? 'bg-ink text-cream' : 'bg-white border border-line shadow-soft')}>
      <div className="flex items-center justify-between"><Chip tone={after ? 'mint' : 'sand'}>{after ? 'After' : 'Before'}</Chip><span className={cx('text-xs font-semibold', after ? 'text-cream/60' : 'text-ink-mute')}>{c.date}</span></div>
      <div className="mt-4 flex items-center gap-3">
        <motion.button whileTap={{ scale: 0.92 }} onClick={onPlay} className={cx('h-12 w-12 shrink-0 rounded-full grid place-items-center', after ? 'bg-coral text-white' : 'bg-ink text-cream')}>{playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="ml-0.5" />}</motion.button>
        <Waveform active={playing} bars={36} height={44} color={after ? '#F4623A' : '#9A9186'} speed={after ? 0.85 : 1.4} />
      </div>
      <div className={cx('mt-4 text-[15px] flex-1', after ? 'text-cream/90' : 'text-ink-soft')}><Transcript text={c.text} fillers={c.fillers} /></div>
    </motion.div>
  )
}

export default function Compare() {
  const { go } = useNav()
  const [playing, setPlaying] = useState<'before' | 'after' | null>(null)
  const play = (s: 'before' | 'after') => {
    if (playing === s) { stopSpeak(); setPlaying(null); return }
    setPlaying(s)
    const ok = speak(C[s].text, { rate: s === 'before' ? 1.25 : 0.95, onend: () => setPlaying(null) })
    if (!ok) setTimeout(() => setPlaying(null), 6000)
  }
  return (
    <Stagger className="mx-auto max-w-5xl px-5 lg:px-10 pt-6 lg:pt-10">
      <Rise><SubTabs group="progress" /></Rise>
      <Rise><Chip tone="mint"><Sparkles size={12} /> Before vs after</Chip>
        <h1 className="display text-4xl sm:text-5xl font-semibold mt-3 leading-[1.05]">Same question, <span className="italic text-coral">seven weeks apart.</span></h1>
        <p className="text-ink-soft text-lg mt-2 max-w-2xl">Each Sunday you answer the same prompt again. Hearing the difference is the best motivation there is.</p></Rise>
      <Rise className="mt-6"><div className="rounded-2xl bg-cream border border-line p-4 text-sm"><span className="font-bold">Prompt · </span><span className="text-ink-soft">{C.prompt}</span></div></Rise>
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <Clip side="before" playing={playing === 'before'} onPlay={() => play('before')} />
        <Clip side="after" playing={playing === 'after'} onPlay={() => play('after')} />
      </div>
      <Rise className="mt-5"><Card className="p-5 sm:p-6">
        <div className="flex items-center justify-between flex-wrap gap-2"><h2 className="font-bold text-lg">What changed</h2><span className="text-xs font-semibold text-ink-mute">Delivery signals, not a judgement of your accent</span></div>
        <div className="mt-3 divide-y divide-line">{C.metrics.map((m, i) => (
          <motion.div key={m.k} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.08 }} className="py-3 grid grid-cols-[1fr_auto_auto_auto] items-center gap-3">
            <span className="font-semibold text-sm sm:text-base">{m.k}</span>
            <span className="text-ink-mute line-through text-sm tabular-nums">{m.a}</span>
            <motion.span initial={{ x: -6, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.5 + i * 0.08 }}><ArrowRight size={14} className="text-mint" /></motion.span>
            <span className="font-bold text-mint tabular-nums">{m.b}</span>
          </motion.div>))}</div>
      </Card></Rise>
      <Rise className="mt-5 flex gap-3 flex-wrap"><Btn size="lg" onClick={() => go('session')}><Mic size={16} /> Record this week’s clip</Btn><Btn size="lg" variant="white" onClick={() => go('weekly')}>Weekly report <ArrowRight size={16} /></Btn></Rise>
      <div className="h-6" />
    </Stagger>
  )
}
