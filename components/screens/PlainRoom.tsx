'use client'

import { useState } from 'react'
import SubTabs from '@/components/SubTabs'
import { Card, Chip, Rise, Stagger } from '@/components/ui'
import { plainFlags } from '@/lib/plain'

export function PlainList({ text }: { text: string }) {
  const flags = plainFlags(text)
  if (!text.trim()) return <p className="text-sm text-ink-soft">Paste a line to check it. Idioms, jargon, and stacked abbreviations show up here.</p>
  if (!flags.length) return <p className="text-sm font-semibold text-mint" role="status">Nothing in this line is likely to stall a listener abroad.</p>
  return (
    <ul className="space-y-3">
      {flags.map((f) => (
        <li key={`${f.kind}-${f.said}`} className="rounded-2xl bg-cream p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-ink-mute">{f.kind}</div>
          <p className="mt-1 text-sm line-through decoration-coral/60">{f.said}</p>
          <p className="mt-1 font-semibold">{f.instead}</p>
          <p className="mt-1 text-sm text-ink-soft">{f.why}</p>
        </li>
      ))}
    </ul>
  )
}

export default function PlainRoom() {
  const [text, setText] = useState('Let us circle back and leverage the SLA ETA before we do the needful.')
  return (
    <Stagger className="mx-auto max-w-3xl px-5 lg:px-10 pt-6 lg:pt-10 pb-8">
      <Rise><SubTabs group="learn" /></Rise>
      <Rise>
        <Chip tone="mint">Plain for the room</Chip>
        <h1 className="display text-4xl sm:text-5xl font-semibold mt-3">Say it so the other country doesn’t have to translate.</h1>
        <p className="text-ink-soft text-lg mt-2">A local list of idioms, jargon, and abbreviations. Nothing is uploaded.</p>
      </Rise>
      <Rise className="mt-6">
        <Card className="p-5 sm:p-6">
          <label className="text-sm font-bold" htmlFor="plain-text">A line from your update</label>
          <textarea id="plain-text" value={text} onChange={(e) => setText(e.target.value)} rows={4} className="mt-2 w-full rounded-2xl border-2 border-line p-3 outline-none focus:border-mint" />
          <div className="mt-4"><PlainList text={text} /></div>
        </Card>
      </Rise>
    </Stagger>
  )
}
