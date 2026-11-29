'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, Globe2, Info, MessageCircle, Mic, X } from 'lucide-react'
import { useState } from 'react'
import { useNav } from '@/components/nav'
import SubTabs from '@/components/SubTabs'
import { Btn, Card, Chip, CodePill, Rise, Stagger, cx, toneBg, toneHex } from '@/components/ui'
import { cultures } from '@/data/data2'
import { speak } from '@/lib/speech'

function Scale({ label, left, right, value, color, delay }: { label: string; left: string; right: string; value: number; color: string; delay: number }) {
  return (
    <div><div className="text-xs font-bold text-ink-mute uppercase tracking-wider">{label}</div>
      <div className="relative mt-2 h-2 rounded-full bg-sand">
        <motion.span className="absolute top-1/2 h-5 w-5 -translate-y-1/2 -translate-x-1/2 rounded-full border-4 border-white shadow-soft" style={{ background: color }} initial={{ left: '50%' }} animate={{ left: `${value}%` }} transition={{ type: 'spring', stiffness: 120, damping: 16, delay }} />
      </div>
      <div className="flex justify-between text-[11px] font-semibold text-ink-mute mt-1.5"><span>{left}</span><span>{right}</span></div></div>
  )
}

export default function Culture() {
  const { go, params } = useNav()
  const [cid, setCid] = useState(params.id && cultures.some((c) => c.id === params.id) ? params.id : 'uk')
  const c = cultures.find((x) => x.id === cid)!
  const [pick, setPick] = useState<number | null>(null)
  const hex = toneHex[c.tone]
  return (
    <Stagger className="mx-auto max-w-5xl px-5 lg:px-10 pt-6 lg:pt-10">
      <Rise><SubTabs group="practice" /></Rise>
      <Rise><Chip tone="iris"><Globe2 size={12} /> Culture-calibrated pushback</Chip>
        <h1 className="display text-4xl sm:text-5xl font-semibold mt-3 leading-[1.05]">Disagree in a way <span className="italic text-coral">this room</span> hears.</h1>
        <p className="text-ink-soft text-lg mt-2 max-w-2xl">The same “no” lands differently in London, Chicago, Berlin and Tokyo. Learn how each room tends to signal doubt, then practise answering it.</p></Rise>

      <Rise className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {cultures.map((x) => (
          <button key={x.id} onClick={() => { setCid(x.id); setPick(null) }} className={cx('relative rounded-2xl p-3.5 text-left border-2 transition-colors', cid === x.id ? 'border-ink bg-white shadow-soft' : 'border-line bg-white/60 hover:bg-white')}>
            {cid === x.id && <motion.span layoutId="culture-dot" className="absolute right-3 top-3 h-2.5 w-2.5 rounded-full" style={{ background: toneHex[x.tone] }} />}
            <CodePill code={x.flag} /><div className="mt-2 font-bold text-sm leading-tight">{x.name.replace(' meeting norms', '')}</div><div className="text-[11px] text-ink-mute font-semibold truncate">{x.who.split(' · ')[0]}</div>
          </button>))}
      </Rise>

      <AnimatePresence mode="wait">
        <motion.div key={c.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }}>
          <div className="mt-5 grid grid-cols-1 md:grid-cols-[1fr_1.1fr] gap-5">
            <Card className="p-6">
              <div className="flex items-center gap-2"><CodePill code={c.flag} /><h2 className="font-bold text-lg">{c.name}</h2></div>
              <p className="text-ink-soft mt-2 leading-relaxed">{c.style}</p>
              <div className="mt-5 space-y-5"><Scale label="Disagreement" left="Indirect" right="Direct" value={c.scale.direct} color={hex} delay={0.1} /><Scale label="Communication" left="Spell it out" right="Read between lines" value={c.scale.context} color={hex} delay={0.2} /></div>
              <div className="mt-5 rounded-2xl bg-cream p-3.5 text-xs text-ink-soft flex gap-2"><Info size={14} className="shrink-0 mt-0.5" /> Tendencies, not rules. People and companies vary, so treat this as a first guess and adjust to the person in front of you.</div>
            </Card>
            <Card className="p-6">
              <h3 className="font-bold flex items-center gap-2"><MessageCircle size={17} className="text-iris" /> Decoder</h3>
              <div className="mt-3 space-y-2.5">{c.decode.map((d, i) => (
                <motion.div key={d.say} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.08 }} className="rounded-2xl bg-cream p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-1 sm:gap-3">
                  <span className="font-semibold">{d.say}</span><span className="text-sm text-ink-soft flex items-start gap-1.5"><ArrowRight size={14} className="text-coral shrink-0 mt-0.5" />{d.mean}</span></motion.div>))}</div>
              <div className={cx('mt-4 rounded-2xl p-3.5', toneBg[c.tone])}><div className="text-[11px] font-bold uppercase tracking-wider">Phrase to keep</div><p className="font-bold mt-0.5">{c.phrase}</p></div>
            </Card>
          </div>

          <div className="mt-5 rounded-[32px] bg-ink text-cream p-6 sm:p-8 relative overflow-hidden grain">
            <motion.div className="absolute -right-16 -bottom-16 h-56 w-56 rounded-full blur-3xl" style={{ background: hex, opacity: 0.45 }} animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 7, repeat: Infinity }} />
            <div className="relative flex items-center justify-between gap-3 flex-wrap"><Chip tone="coral">Quick drill · pick the best reply</Chip><span className="text-xs text-cream/60">{c.who}</span></div>
            <button onClick={() => speak(c.prompt.split(': ').slice(1).join(': '), { lang: c.id === 'us' ? 'en-US' : 'en-GB', rate: 0.95 })} className="relative mt-4 text-left display text-xl sm:text-2xl leading-snug hover:text-white">{c.prompt}</button>
            <div className="relative mt-5 grid gap-2.5">{c.options.map((o, k) => {
              const st = pick === null ? 'idle' : o.good ? 'right' : k === pick ? 'wrong' : 'dim'
              return (
                <motion.button key={o.t} whileTap={{ scale: 0.98 }} animate={st === 'wrong' ? { x: [0, -8, 8, -4, 4, 0] } : {}} onClick={() => pick === null && setPick(k)}
                  className={cx('text-left rounded-2xl px-4 py-3.5 border-2 transition-colors', st === 'idle' && 'border-white/15 bg-white/5 hover:bg-white/10', st === 'right' && 'border-mint bg-mint/20', st === 'wrong' && 'border-coral bg-coral/20', st === 'dim' && 'border-white/10 opacity-50')}>
                  <div className="flex items-start justify-between gap-3"><span className="font-semibold">{o.t}</span>{st === 'right' && <Check size={18} className="text-mint shrink-0" strokeWidth={3} />}{st === 'wrong' && <X size={18} className="text-coral shrink-0" strokeWidth={3} />}</div>
                  <AnimatePresence>{pick !== null && (st === 'right' || st === 'wrong') && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="text-sm text-cream/75 mt-1.5">{o.why}</motion.p>}</AnimatePresence>
                </motion.button>)
            })}</div>
            <AnimatePresence>{pick !== null && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="relative mt-5 flex gap-3 flex-wrap">
                <Btn onClick={() => go('rehearsal', { scenario: c.id === 'us' ? 's2' : 's1' })}><Mic size={16} /> Rehearse it live by voice</Btn>
                <Btn variant="soft" onClick={() => { const i = cultures.indexOf(c); setCid(cultures[(i + 1) % cultures.length].id); setPick(null) }}>Next room <ArrowRight size={16} /></Btn>
              </motion.div>)}</AnimatePresence>
          </div>
        </motion.div>
      </AnimatePresence>
      <p className="mt-6 text-xs text-ink-mute">Approach informed by cross-cultural research such as Erin Meyer’s <i>The Culture Map</i>. Our goal is clarity on both sides, not changing who you are.</p>
    </Stagger>
  )
}
