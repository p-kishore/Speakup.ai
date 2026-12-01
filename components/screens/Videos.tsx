'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Clock, Lightbulb, Play, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { useNav } from '@/components/nav'
import SubTabs from '@/components/SubTabs'
import { Btn, Chip, Rise, Stagger, cx, toneBg, toneHex } from '@/components/ui'
import { videos, videoTags, type Video } from '@/data/data2'

const thumb = (yt: string) => `https://i.ytimg.com/vi/${yt}/hqdefault.jpg`

function Thumb({ v, big = false }: { v: Video; big?: boolean }) {
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-[22px] bg-ink" style={{ background: `linear-gradient(135deg, ${toneHex[v.tone]}, #2A1F3D)` }}>
      <img src={thumb(v.yt)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }} />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0" />
      <motion.div whileHover={{ scale: 1.1 }} className={cx('absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/95 grid place-items-center shadow-pop', big ? 'h-20 w-20' : 'h-12 w-12')}>
        <Play size={big ? 30 : 18} fill="#1E1A16" className="ml-1 text-ink" />
      </motion.div>
      <span className="absolute bottom-2.5 right-2.5 rounded-md bg-black/75 px-1.5 py-0.5 text-[11px] font-bold text-white">{v.length}</span>
    </div>
  )
}

export function Videos() {
  const { go } = useNav()
  const [tag, setTag] = useState('All')
  const list = videos.filter((v) => tag === 'All' || v.tag === tag)
  const pick = videos[0]
  return (
    <Stagger className="mx-auto max-w-6xl px-5 lg:px-10 pt-6 lg:pt-10">
      <Rise><SubTabs group="learn" /></Rise>
      <Rise><Chip tone="coral"><Play size={11} fill="currentColor" /> Video techniques</Chip>
        <h1 className="display text-4xl sm:text-5xl font-semibold mt-3 leading-[1.05]">Watch the best. Then <span className="italic text-coral">practise</span> one thing.</h1>
        <p className="text-ink-soft text-lg mt-2 max-w-2xl">Hand-picked talks on structure, voice and presence. Each comes with the one technique worth stealing and a drill to make it yours.</p></Rise>

      <Rise className="mt-7"><button onClick={() => go('video', { id: pick.id })} className="group w-full text-left">
        <div className="grid grid-cols-1 md:grid-cols-[1.25fr_1fr] gap-5 rounded-[32px] bg-white border border-line shadow-soft p-4 sm:p-5 hover:shadow-pop transition-shadow">
          <Thumb v={pick} big />
          <div className="flex flex-col justify-center p-1 sm:p-2">
            <Chip tone="sun" className="self-start">Editor’s pick · start here</Chip>
            <h2 className="display text-2xl sm:text-3xl font-semibold mt-3 leading-tight">{pick.title}</h2>
            <p className="text-sm text-ink-mute font-semibold mt-1">{pick.speaker} · {pick.channel}</p>
            <div className="mt-4 rounded-2xl bg-coral-soft p-4"><div className="text-[11px] font-bold uppercase tracking-wider text-coral-dark flex items-center gap-1"><Lightbulb size={12} /> Key technique</div><p className="font-bold mt-1">{pick.technique}</p></div>
            <div className="mt-4 font-semibold text-coral-dark flex items-center gap-1.5 text-sm group-hover:gap-2.5 transition-all">Watch and practise <ArrowRight size={15} /></div>
          </div>
        </div>
      </button></Rise>

      <Rise className="mt-8 -mx-5 px-5 overflow-x-auto no-scrollbar"><div className="flex gap-2 w-max">
        {videoTags.map((t) => <button key={t} onClick={() => setTag(t)} className={cx('relative rounded-full px-4 h-10 text-sm font-semibold whitespace-nowrap', tag === t ? 'text-cream' : 'bg-white border border-line text-ink-soft hover:text-ink')}>
          {tag === t && <motion.span layoutId="v-tag" className="absolute inset-0 rounded-full bg-ink" />}<span className="relative">{t}</span></button>)}
      </div></Rise>

      <motion.div layout className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <AnimatePresence mode="popLayout">
          {list.map((v, i) => (
            <motion.button layout key={v.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ delay: i * 0.04 }} whileHover={{ y: -5 }}
              onClick={() => go('video', { id: v.id })} className="group text-left rounded-[28px] bg-white border border-line shadow-soft p-3 hover:shadow-pop transition-shadow">
              <Thumb v={v} />
              <div className="p-2 pt-3.5">
                <div className="flex items-center gap-2"><span className={cx('rounded-full px-2.5 py-0.5 text-[11px] font-bold', toneBg[v.tone])}>{v.tag}</span><span className="text-xs font-semibold text-ink-mute truncate">{v.speaker}</span></div>
                <h3 className="font-bold leading-snug mt-2 line-clamp-2">{v.title}</h3>
                <p className="text-sm text-ink-soft mt-1.5 flex items-start gap-1.5"><Lightbulb size={14} className="text-coral shrink-0 mt-0.5" /> {v.technique}</p>
              </div>
            </motion.button>
          ))}
        </AnimatePresence>
      </motion.div>
      <p className="mt-8 text-xs text-ink-mute flex items-center gap-1.5"><ShieldCheck size={14} /> Videos play from YouTube in privacy-enhanced mode. Speakup never downloads or copies video or audio.</p>
    </Stagger>
  )
}

export function VideoDetail() {
  const { go, params } = useNav()
  const v = videos.find((x) => x.id === params.id) || videos[0]
  const idx = videos.indexOf(v)
  const next = videos[(idx + 1) % videos.length]
  const [playing, setPlaying] = useState(false)
  return (
    <div className="mx-auto max-w-5xl px-5 lg:px-10 pt-6 lg:pt-10">
      <button onClick={() => go('videos')} className="flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink"><ArrowLeft size={16} /> All videos</button>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mt-4">
        <div className="relative aspect-video w-full overflow-hidden rounded-[28px] bg-ink shadow-pop">
          {playing ? (
            <iframe className="absolute inset-0 h-full w-full" src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.yt)}?autoplay=1&rel=0&modestbranding=1`} title={v.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
          ) : (
            <button onClick={() => setPlaying(true)} className="group absolute inset-0 w-full" aria-label={`Play ${v.title}`}><Thumb v={v} big /></button>
          )}
        </div>
      </motion.div>
      <div className="mt-5 flex items-start justify-between gap-4 flex-wrap">
        <div className="min-w-0"><h1 className="display text-3xl sm:text-4xl font-semibold leading-tight">{v.title}</h1>
          <p className="text-ink-mute font-semibold mt-1 flex items-center gap-2 flex-wrap">{v.speaker} · {v.channel} <span className="flex items-center gap-1"><Clock size={14} /> {v.length}</span></p></div>
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-[1.2fr_1fr] gap-5">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="rounded-[32px] p-6 sm:p-7 text-white relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${toneHex[v.tone]}, #2A1F3D 130%)` }}>
          <motion.div className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-white/15" animate={{ scale: [1, 1.12, 1] }} transition={{ repeat: Infinity, duration: 6 }} />
          <div className="relative"><div className="text-xs font-bold uppercase tracking-[0.14em] text-white/75 flex items-center gap-1.5"><Lightbulb size={14} /> Key technique</div>
            <h2 className="display text-3xl font-semibold mt-2 leading-tight">{v.technique}</h2>
            <p className="mt-3 text-white/85 leading-relaxed">{v.summary}</p>
            <Btn size="lg" variant="white" className="mt-6" onClick={() => go(v.drill.to, v.drill.params || {})}>Practise this technique <ArrowRight size={16} /></Btn></div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="rounded-[32px] bg-white border border-line shadow-soft p-6">
          <h3 className="font-bold">Three things to notice</h3>
          <ol className="mt-4 space-y-3">{v.points.map((p, i) => (
            <motion.li key={p} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 + i * 0.1 }} className="flex gap-3">
              <span className={cx('h-7 w-7 rounded-full grid place-items-center text-sm font-bold shrink-0', toneBg[v.tone])}>{i + 1}</span><span className="text-ink-soft leading-snug pt-0.5">{p}</span></motion.li>))}</ol>
          <p className="mt-5 text-xs text-ink-mute">Summary written by Speakup. Watch the talk for the speaker’s full argument.</p>
        </motion.div>
      </div>
      <button onClick={() => go('video', { id: next.id })} className="group mt-6 w-full text-left rounded-3xl bg-cream hover:bg-sand transition-colors p-4 flex items-center gap-4">
        <div className="w-28 shrink-0"><Thumb v={next} /></div>
        <div className="min-w-0 flex-1"><div className="text-xs font-bold text-ink-mute uppercase tracking-wider">Up next</div><div className="font-bold leading-snug mt-0.5 line-clamp-2">{next.title}</div></div>
        <ArrowRight size={18} className="text-coral-dark shrink-0 group-hover:translate-x-1 transition-transform" />
      </button>
      <div className="h-6" />
    </div>
  )
}
