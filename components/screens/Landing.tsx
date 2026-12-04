'use client'

import { motion } from 'framer-motion'
import { ArrowRight, CalendarClock, Check, Ear, Flame, Headphones, Mic, Play, Shield, Sparkles, Target } from 'lucide-react'
import { useNav } from '@/components/nav'
import { Btn, Chip, CodePill, CountUp, Logo, Reveal, Ring, Waveform, cx } from '@/components/ui'
import { accents, frameworks } from '@/data/data'

function HeroMock() {
  return (
    <div className="relative mx-auto w-full max-w-[520px]">
      <div className="absolute -inset-10 -z-10 bg-[radial-gradient(circle_at_30%_20%,#FFD3C5,transparent_55%),radial-gradient(circle_at_80%_70%,#E6E3FF,transparent_55%)]" />
      <motion.div initial={{ opacity: 0, y: 40, rotate: 3 }} animate={{ opacity: 1, y: 0, rotate: -2 }} transition={{ type: 'spring', stiffness: 70, damping: 16, delay: 0.2 }}
        className="rounded-[36px] bg-ink text-cream p-6 shadow-pop relative overflow-hidden">
        <div className="absolute -right-16 -top-16 h-52 w-52 rounded-full bg-coral/40 blur-3xl" />
        <div className="flex items-center justify-between relative">
          <Chip tone="coral"><span className="h-1.5 w-1.5 rounded-full bg-coral animate-pulse" /> Recording · 0:34</Chip>
          <span className="text-xs text-cream/60">Past · Present · Future</span>
        </div>
        <p className="relative mt-5 text-[17px] leading-relaxed text-cream/90">
          “Quick update on the migration. We are <mark className="bg-coral-dark text-white rounded px-1">um</mark> amber but recoverable. Mapping is done, testing is at seventy percent, and <mark className="bg-sun text-ink rounded px-1">I think maybe</mark> we hold the 28th if you approve…”
        </p>
        <div className="relative mt-4"><Waveform bars={44} height={64} color="#FF8A66" /></div>
        <div className="relative mt-4 grid grid-cols-3 gap-2 text-center">
          {[['Pace', '142', 'WPM'], ['Fillers', '4.2', '/min'], ['Pauses', '71', '/100']].map(([a, b, c]) => (
            <div key={a} className="rounded-2xl bg-white/8 border border-white/10 py-2.5"><div className="text-[11px] uppercase tracking-wider text-cream/80">{a}</div><div className="text-xl font-bold">{b}<span className="text-xs font-medium text-cream/80 ml-0.5">{c}</span></div></div>
          ))}
        </div>
      </motion.div>
      <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.9 }} className="absolute -left-2 sm:-left-8 -bottom-10 animate-float">
        <div className="rounded-2xl bg-white shadow-pop border border-line px-4 py-3 flex items-center gap-3"><div className="h-9 w-9 grid place-items-center rounded-xl bg-mint-soft text-mint"><Check size={18} strokeWidth={3} /></div><div><div className="text-xs text-ink-mute">Structure</div><div className="font-bold text-sm">Answer first ✓</div></div></div>
      </motion.div>
      <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.1 }} className="absolute -right-2 sm:-right-8 -top-5 animate-float [animation-delay:1.5s]">
        <div className="rounded-2xl bg-white shadow-pop border border-line px-4 py-3 flex items-center gap-3"><div className="h-9 w-9 grid place-items-center rounded-xl bg-sun-soft"><Flame size={18} className="text-sun" fill="#FFB938" /></div><div><div className="text-xs text-ink-mute">Streak</div><div className="font-bold text-sm">12 days</div></div></div>
      </motion.div>
    </div>
  )
}

export default function Landing() {
  const { go } = useNav()
  return (
    <div className="relative overflow-hidden">
      <header className="sticky top-0 z-40 bg-cream/80 backdrop-blur border-b border-line/60">
        <div className="mx-auto max-w-6xl flex items-center justify-between gap-2 px-3.5 sm:px-5 h-16">
          <Logo size={24} />
          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-ink-soft">
            <a href="#loop" className="hover:text-ink">Daily loop</a><a href="#rehearse" className="hover:text-ink">Rehearse</a><a href="#accents" className="hover:text-ink">Accents</a><a href="#stance" className="hover:text-ink">Our stance</a>
          </nav>
          <div className="flex items-center gap-1.5 shrink-0">
            <Btn variant="ghost" size="sm" className="!h-11 !px-3 sm:!hidden" onClick={() => go('home')}>Demo</Btn>
            <Btn variant="ghost" size="sm" className="!hidden sm:!inline-flex !h-11 !px-4" onClick={() => go('home')}>Open demo app</Btn>
            <Btn size="sm" className="!h-11 !px-3.5 sm:!px-4" onClick={() => go('onboarding')}>Start free</Btn>
          </div>
        </div>
      </header>
      <main id="content">

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-5 pt-12 pb-20 lg:pt-20 grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-14 items-center">
        <div>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}><Chip tone="coral" className="mb-6"><Sparkles size={13} /> Ten minutes a day. Visible in three weeks.</Chip></motion.div>
          <h1 className="display text-[44px] sm:text-6xl lg:text-[72px] leading-[1.02] font-semibold">
            {['Speak', 'up', 'in', 'the', 'room'].map((w, i) => (
              <motion.span key={i} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.08, type: 'spring', stiffness: 120, damping: 16 }} className="inline-block mr-[0.25em]">{w}</motion.span>
            ))}
            <br />
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="italic text-coral-dark">where it counts.</motion.span>
          </h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} className="mt-6 text-lg sm:text-xl text-ink-soft max-w-xl leading-relaxed">
            Speakup is a daily-practice coach for professionals who talk to senior stakeholders across countries. Sound clear and credible, and understand every accent on the call.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.95 }} className="mt-9 flex flex-col min-[420px]:flex-row flex-wrap gap-3">
            <Btn size="lg" className="w-full min-[420px]:w-auto !px-5 sm:!px-7" onClick={() => go('onboarding')}>Start your first 10 minutes <ArrowRight size={18} /></Btn>
            <Btn size="lg" variant="white" className="w-full min-[420px]:w-auto !px-5 sm:!px-7" onClick={() => go('session')}><Play size={16} fill="currentColor" /> Try a sample drill</Btn>
          </motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }} className="mt-8 flex items-center gap-4 text-sm text-ink-soft">
            <div className="flex -space-x-2">{['#F4623A', '#5B4BF0', '#1FA67A', '#FFB938'].map((c, i) => <span key={i} className="h-8 w-8 rounded-full border-2 border-cream" style={{ background: c }} />)}</div>
            Built for consultants, PMs and cross-border teams
          </motion.div>
        </div>
        <HeroMock />
      </section>

      {/* Problem */}
      <section className="bg-ink text-cream relative overflow-hidden grain">
        <div className="mx-auto max-w-6xl px-5 py-24">
          <Reveal><div className="text-xs font-bold tracking-[0.14em] uppercase text-coral-dark">Two problems, one product</div>
            <h2 className="display text-4xl sm:text-5xl mt-3 max-w-3xl font-semibold">Being understood is half the call. Understanding them is the other half.</h2></Reveal>
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-5">
            <Reveal><div className="rounded-[32px] bg-white/6 border border-white/10 p-8 h-full">
              <div className="h-12 w-12 rounded-2xl bg-coral grid place-items-center mb-5"><Mic size={22} /></div>
              <h3 className="display text-2xl font-semibold">Output: sound credible</h3>
              <p className="text-cream/70 mt-2">Fillers, rambling openings, no structure, hedging, freezing when a senior person interrupts.</p>
              <div className="mt-6 flex flex-wrap gap-2">{['um… so basically', 'I think maybe', 'burying the ask', 'rushing'].map((t) => <span key={t} className="rounded-full px-3 py-1.5 text-sm bg-white/10 line-through decoration-coral decoration-2">{t}</span>)}</div>
            </div></Reveal>
            <Reveal delay={0.1}><div className="rounded-[32px] bg-white/6 border border-white/10 p-8 h-full">
              <div className="h-12 w-12 rounded-2xl bg-iris grid place-items-center mb-5"><Ear size={22} /></div>
              <h3 className="display text-2xl font-semibold">Input: follow every accent</h3>
              <p className="text-cream/70 mt-2">Fast or unfamiliar English on a live call, no replay. Dates, figures and names are where meetings go wrong.</p>
              <div className="mt-6 flex items-end gap-1 h-12">{Array.from({ length: 36 }).map((_, i) => <motion.span key={i} className="flex-1 rounded-full bg-iris/80" initial={{ height: 6 }} whileInView={{ height: 8 + Math.abs(Math.sin(i * 0.7) * 36) }} viewport={{ once: true }} transition={{ delay: i * 0.02, type: 'spring' }} />)}</div>
              <p className="mt-3 text-sm text-cream/60">“We have <b className="text-white">fifteen</b> days and <b className="text-white">fifty</b> thousand.” Which one did you hear?</p>
            </div></Reveal>
          </div>
        </div>
      </section>

      {/* Loop */}
      <section id="loop" className="mx-auto max-w-6xl px-5 py-24">
        <Reveal><div className="text-xs font-bold tracking-[0.14em] uppercase text-coral-dark">The daily loop</div><h2 className="display text-4xl sm:text-5xl mt-3 max-w-2xl font-semibold">Ten minutes. Three parts. One specific takeaway.</h2></Reveal>
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-5">
          {[{ t: 'Warm-up', m: '2 min', d: 'A pace, breath or one-sentence clarity drill to get your voice moving.', icon: Sparkles, c: 'bg-sun-soft text-[#7A4E00]' },
            { t: 'Core drill', m: '5 min', d: 'One scenario or technique. Recorded and scored on pace, fillers, pauses and structure.', icon: Target, c: 'bg-coral-soft text-coral-dark' },
            { t: 'Listen', m: '3 min', d: 'An accent comprehension clip with real-meeting questions: numbers, actions, key points.', icon: Headphones, c: 'bg-iris-soft text-iris' }].map((s, i) => (
            <Reveal key={s.t} delay={i * 0.1}>
              <motion.div whileHover={{ y: -6 }} className="rounded-[32px] bg-white border border-line shadow-soft p-7 h-full">
                <div className="flex items-center justify-between"><div className={cx('h-12 w-12 grid place-items-center rounded-2xl', s.c)}><s.icon size={22} /></div><span className="text-sm font-bold text-ink-mute">{s.m}</span></div>
                <h3 className="display text-2xl font-semibold mt-5">{i + 1}. {s.t}</h3><p className="text-ink-soft mt-2">{s.d}</p>
              </motion.div>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-5"><div className="rounded-[32px] bg-mint-soft p-6 flex items-center gap-4"><div className="h-11 w-11 rounded-2xl bg-mint text-white grid place-items-center shrink-0"><Check strokeWidth={3} /></div>
          <p className="font-semibold text-lg">Ends with a takeaway like “Your ask landed at 0:48. Open with it by second 10.” Never a generic “Great job”.</p></div></Reveal>
      </section>

      {/* Rehearse */}
      <section id="rehearse" className="bg-sand/60 border-y border-line">
        <div className="mx-auto max-w-6xl px-5 py-24 grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
          <Reveal>
            <div className="text-xs font-bold tracking-[0.14em] uppercase text-coral-dark">Scenario rehearsal</div>
            <h2 className="display text-4xl sm:text-5xl mt-3 font-semibold">Rehearse with an AI stakeholder who interrupts.</h2>
            <p className="mt-5 text-lg text-ink-soft">Pick a situation. We fill it with your role, your topic and the real people from your three recurring meetings. Turn up the accent, pace, interruptions and hostility as you improve.</p>
            <ul className="mt-6 space-y-3">{['Role-neutral scenarios, personalised to you', 'Four difficulty dials, not just “easy / hard”', 'Instant coaching on the exact sentence that slipped'].map((t) => <li key={t} className="flex gap-3 font-medium"><Check size={20} className="text-mint shrink-0 mt-0.5" strokeWidth={3} />{t}</li>)}</ul>
            <Btn className="mt-8" onClick={() => go('scenarios')}>Browse scenarios <ArrowRight size={16} /></Btn>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="rounded-[32px] bg-white border border-line shadow-pop p-6 space-y-4">
              <div className="flex items-center gap-3"><div className="h-12 w-12 rounded-full grid place-items-center text-white font-display font-semibold bg-gradient-to-br from-coral to-[#2A1F3D]">EW</div><div><div className="font-semibold">Eleanor Whitcombe</div><div className="text-sm text-ink-mute">Programme Director · London <CodePill code="UK" /></div></div><Chip tone="coral" className="ml-auto">Interrupting</Chip></div>
              <div className="rounded-2xl bg-cream p-4 max-w-[85%] text-[15px]">Sixty seconds on where the migration stands. Go.</div>
              <div className="rounded-2xl bg-ink text-cream p-4 max-w-[85%] ml-auto text-[15px]">Amber but recoverable. We finished mapping and the—</div>
              <motion.div initial={{ opacity: 0, scale: .9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: .5 }} className="rounded-2xl bg-coral-soft text-coral-dark p-4 max-w-[85%] text-[15px] font-medium">Sorry to cut in. When exactly does the cutover land?</motion.div>
              <div className="rounded-2xl border-2 border-dashed border-sun bg-sun-soft p-3 text-sm font-semibold flex gap-2"><Sparkles size={16} className="text-sun shrink-0 mt-0.5" /> Pause-and-reframe: two seconds, then date first.</div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Accents */}
      <section id="accents" className="mx-auto max-w-6xl px-5 py-24">
        <Reveal><div className="text-xs font-bold tracking-[0.14em] uppercase text-coral-dark">Accent comprehension</div><h2 className="display text-4xl sm:text-5xl mt-3 max-w-3xl font-semibold">Train your ear on the voices in your calendar.</h2>
          <p className="text-lg text-ink-soft mt-4 max-w-2xl">Controllable speed. Dictation, key points, action items and spot-the-number. The trainer serves more of what you miss.</p></Reveal>
        <div className="mt-10 -mx-5 overflow-hidden"><div className="flex gap-3 w-max animate-marquee px-5">
          {[...accents, ...accents].map((a, i) => (
            <div key={i} className="flex items-center gap-3 rounded-full bg-white border border-line shadow-soft pl-2 pr-5 py-2"><CodePill code={a.code} /><span className="font-semibold">{a.name}</span><span className="text-ink-mute text-sm">{a.region}</span></div>
          ))}
        </div></div>
      </section>

      {/* Progress + prep */}
      <section className="mx-auto max-w-6xl px-5 pb-24 grid grid-cols-1 md:grid-cols-2 gap-5">
        <Reveal><div className="rounded-[32px] bg-white border border-line shadow-soft p-8 h-full">
          <div className="text-xs font-bold tracking-[0.14em] uppercase text-coral-dark">Measurable progress</div>
          <h3 className="display text-3xl mt-2 font-semibold">“Your filler rate dropped from 9 to 5 per minute.”</h3>
          <div className="mt-6 flex items-center gap-6"><Ring value={78} size={112} color="#1FA67A"><div className="text-center"><div className="text-2xl font-bold"><CountUp to={46} suffix="%" /></div><div className="text-[10px] text-ink-mute -mt-0.5">fewer fillers</div></div></Ring>
            <p className="text-ink-soft">Pace, fillers, pauses, structure, conciseness and clarity, tracked weekly with honest reliability labels.</p></div>
        </div></Reveal>
        <Reveal delay={0.1}><div className="rounded-[32px] bg-coral-dark text-white p-8 h-full relative overflow-hidden">
          <div className="absolute -right-10 -bottom-10 h-52 w-52 rounded-full bg-white/15" />
          <CalendarClock size={28} /><h3 className="display text-3xl mt-3 font-semibold">Pre-meeting prep mode</h3>
          <p className="mt-2 text-white/85 text-lg">Type “Thursday, steering committee, UK director.” Get a 15-minute rehearsal built for that exact room.</p>
          <Btn variant="white" className="mt-6" onClick={() => go('prep')}>Try prep mode <ArrowRight size={16} /></Btn>
        </div></Reveal>
      </section>

      {/* Stance */}
      <section id="stance" className="bg-ink text-cream">
        <div className="mx-auto max-w-4xl px-5 py-24 text-center">
          <Reveal><Shield className="mx-auto text-sun" size={36} />
            <h2 className="display text-4xl sm:text-6xl mt-5 font-semibold">Clarity, <span className="italic text-coral-dark">not</span> accent erasure.</h2>
            <p className="mt-6 text-lg text-cream/70 max-w-2xl mx-auto">You will never see an “accent score”. We measure whether you are understood: pace, pauses and intelligibility. Your voice stays yours.</p></Reveal>
          <Reveal delay={.1}><div className="mt-10 flex justify-center gap-3 flex-wrap">{frameworks.slice(0, 4).map((f) => <Chip key={f.id} tone="sand">{f.name}</Chip>)}<Chip tone="sand">+ 4 more frameworks</Chip></div></Reveal>
          <Reveal delay={.15}><Btn size="lg" className="mt-12" onClick={() => go('onboarding')}>Start free <ArrowRight size={18} /></Btn></Reveal>
        </div>
      </section>
      <footer className="bg-ink text-cream/80 text-center text-sm pb-10"><button className="underline min-h-11 px-3" onClick={() => go('home')}>Open demo app</button></footer>
      </main>
    </div>
  )
}
