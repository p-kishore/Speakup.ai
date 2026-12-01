'use client'

import { motion } from 'framer-motion'
import { ArrowDownRight, ArrowRight, ArrowUpRight, Flame, Info } from 'lucide-react'
import { useState } from 'react'
import { useNav } from '@/components/nav'
import { usePractice } from '@/components/practice'
import SubTabs from '@/components/SubTabs'
import { Btn, Card, Chip, CountUp, LineChart, Rise, Stagger, cx } from '@/components/ui'
import { accents, metrics, weeks } from '@/data/data'

export default function Progress() {
  const { go, streak } = useNav()
  const { state } = usePractice()
  const [mid, setMid] = useState('fillers')
  const [range, setRange] = useState<4 | 8>(8)
  const liveChart = !state.sample && state.series.pace.length >= 2
  const chartMetrics = liveChart
    ? metrics.map((m) => ({ ...m, data: (state.series[m.id === 'concise' ? 'concise' : m.id as 'pace'] as number[]) || [] }))
    : metrics
  const chartWeeks = liveChart ? state.series.weeks : weeks
  const m = chartMetrics.find((x) => x.id === mid)!
  const data = m.data.slice(-range), labels = chartWeeks.slice(-range)
  const emptyLive = !state.sample && state.series.pace.length < 2
  const listenAvg = (() => {
    const vals = Object.values(state.listening)
    if (!vals.length || vals.every((v) => v.attempts === 0)) return state.sample ? 78 : 0
    return Math.round(vals.reduce((a, v) => a + v.acc, 0) / vals.length)
  })()
  const first = data[0], last = data[data.length - 1]
  const delta = last - first
  const good = m.better === 'up' ? delta > 0 : delta < 0
  const dec = m.id === 'fillers' ? 1 : 0
  const accSorted = [...accents].sort((a, b) => a.acc - b.acc)
  return (
    <Stagger className="mx-auto max-w-6xl px-5 lg:px-10 pt-6 lg:pt-10">
      <Rise><SubTabs group="progress" /></Rise>
      <Rise className="flex flex-wrap items-end justify-between gap-3"><div><Chip tone="mint">Progress</Chip><h1 className="display text-4xl sm:text-5xl font-semibold mt-3">Eight weeks in. It shows.</h1></div>
        <Btn variant="white" onClick={() => go('weekly')}>Read this week’s report <ArrowRight size={16} /></Btn></Rise>

      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[{ l: 'Streak', v: streak, u: 'days', i: <Flame size={16} className="text-sun" fill="#FFB938" /> }, { l: 'Minutes practised', v: Math.round(state.minutesTotal), u: 'min' }, { l: 'Sessions', v: state.sessionsTotal, u: '' }, { l: 'Listening accuracy', v: listenAvg, u: '%' }].map((s, i) => (
          <Rise key={s.l}><Card className="p-5"><div className="text-xs font-bold text-ink-mute uppercase tracking-wider flex items-center gap-1.5">{s.i}{s.l}</div><div className="display text-4xl font-semibold mt-1"><CountUp to={s.v} delay={i * 0.1} /><span className="text-base text-ink-mute font-sans font-medium ml-1">{s.u}</span></div></Card></Rise>))}
      </div>

      <Rise className="mt-5"><Card className="p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-1 px-1">{metrics.map((x) => (
            <button key={x.id} onClick={() => setMid(x.id)} className={cx('relative rounded-full px-4 h-10 text-sm font-semibold whitespace-nowrap', mid === x.id ? 'text-cream' : 'bg-sand text-ink-soft hover:text-ink')}>
              {mid === x.id && <motion.span layoutId="metric-pill" className="absolute inset-0 rounded-full bg-ink" />}<span className="relative">{x.label}</span></button>))}</div>
          <div className="flex rounded-full bg-sand p-1">{([4, 8] as const).map((r) => <button key={r} onClick={() => setRange(r)} className={cx('rounded-full px-3.5 h-8 text-xs font-bold', range === r ? 'bg-white shadow-soft' : 'text-ink-mute')}>{r}w</button>)}</div>
        </div>
        <div className="mt-6 flex flex-wrap items-end gap-x-6 gap-y-2">
          <div className="display text-6xl font-semibold" key={mid + range}><CountUp to={last} decimals={dec} duration={0.9} /><span className="text-xl text-ink-mute font-sans font-medium ml-1.5">{m.unit}</span></div>
          <span className={cx('mb-2 inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-bold', good ? 'bg-mint-soft text-mint' : 'bg-coral-soft text-coral-dark')}>{delta > 0 ? <ArrowUpRight size={15} /> : <ArrowDownRight size={15} />}{Math.abs(delta).toFixed(dec)} {m.unit} {good ? 'better' : 'worse'}</span>
          <span className="mb-2 text-sm text-ink-soft">Target: <b className="text-ink">{m.target}</b> · {m.note}</span>
        </div>
        <div className="mt-4">{emptyLive ? <div className="rounded-3xl border border-dashed border-line p-8 text-center"><p className="font-semibold">Complete two sessions to see a trend.</p><p className="text-sm text-ink-soft mt-1">Pace, fillers and pauses will plot here from your own recordings.</p><Btn className="mt-4" onClick={() => go('session')}>Start a session</Btn></div> : <LineChart id={mid} data={data.length ? data : [0]} labels={labels.length ? labels : ['Now']} color={m.tone} unit={m.unit} decimals={dec} />}</div>
        <div className="mt-3 flex items-start gap-2 text-xs text-ink-mute"><Info size={14} className="shrink-0 mt-0.5" />{state.sample && !liveChart ? 'Sample trajectory, so you can see the shape of eight weeks. ' : ''}{state.liveSessions.length ? 'Sessions you record are listed under the chart. ' : ''}{['structure', 'concise', 'clarity'].includes(m.id) ? 'Medium reliability. Rubric-based. Clarity measures how easily you are understood, never an accent score.' : 'High reliability. Measured from transcript timing and silence detection.'}</div>
      </Card></Rise>

      {state.liveSessions.length > 0 && (
        <Rise className="mt-5"><Card className="p-5 sm:p-6">
          <h3 className="font-bold text-lg">Your latest sessions</h3>
          <ul className="mt-3 divide-y divide-line">
            {state.liveSessions.slice(0, 5).map((s) => (
              <li key={s.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0"><div className="font-semibold capitalize">{s.kind}</div><div className="text-sm text-ink-soft truncate">{s.prompt || s.score?.takeaway || 'Practice'}</div></div>
                <div className="text-sm font-bold tabular-nums shrink-0">{s.score ? `${s.score.pace} wpm` : `${s.minutes} min`}</div>
              </li>
            ))}
          </ul>
        </Card></Rise>
      )}

      <div className="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Rise><Card className="p-5 sm:p-6 h-full">
          <h3 className="font-bold text-lg">Consistency</h3><p className="text-sm text-ink-soft">Last 5 weeks</p>
          <div className="mt-4 grid grid-cols-7 gap-2">{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <div key={i} className="text-center text-[11px] font-semibold text-ink-mute">{d}</div>)}
            {(state.calendar.length ? state.calendar : Array(35).fill(0)).map((c, i) => <motion.div key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.015, type: 'spring' }} className={cx('aspect-square rounded-xl', c ? 'bg-coral' : 'bg-sand')} style={{ opacity: c ? 0.5 + ((i * 7) % 5) * 0.12 : 1 }} />)}</div>
        </Card></Rise>
        <Rise><Card className="p-5 sm:p-6 h-full">
          <h3 className="font-bold text-lg">Listening accuracy by accent</h3><p className="text-sm text-ink-soft">Weakest first. These get served more.</p>
          <div className="mt-4 space-y-2.5">{accSorted.map((a) => ({ ...a, acc: state.listening[a.id]?.acc ?? (state.sample ? a.acc : 0) })).sort((a, b) => a.acc - b.acc).slice(0, 7).map((a, i) => (
            <div key={a.id} className="flex items-center gap-3"><span className="w-28 text-sm font-semibold truncate">{a.name}</span>
              <div className="flex-1 h-3 rounded-full bg-sand overflow-hidden"><motion.div className="h-full rounded-full" style={{ background: a.acc < 66 ? '#F4623A' : '#5B4BF0' }} initial={{ width: 0 }} animate={{ width: `${a.acc}%` }} transition={{ duration: 1, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }} /></div>
              <span className="w-10 text-right text-sm font-bold tabular-nums">{a.acc}%</span></div>))}</div>
        </Card></Rise>
      </div>

      <Rise className="mt-5"><Card className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold text-lg">Delivery signals</h3><Chip tone="sand">Low–medium reliability · directional only</Chip></div>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">{[['Hedging phrases', '1.8 /min', 'from 3.1', 'mint'], ['Upspeak on statements', 'Low', 'steady', 'mint'], ['Pitch variety', 'Good', 'from Fair', 'iris']].map(([a, b, c, t]) => (
          <div key={a} className="rounded-2xl bg-cream p-4"><div className="text-xs font-bold text-ink-mute uppercase tracking-wider">{a}</div><div className="text-2xl font-bold mt-1">{b}</div><div className={cx('text-xs font-semibold', t === 'mint' ? 'text-mint' : 'text-iris')}>{c}</div></div>))}</div>
        <p className="text-xs text-ink-mute mt-3">These are delivery signals from your voice and wording. They are not psychological claims about your confidence.</p>
      </Card></Rise>
    </Stagger>
  )
}
