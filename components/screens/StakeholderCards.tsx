'use client'

import { useEffect, useState } from 'react'
import SubTabs from '@/components/SubTabs'
import { Btn, Card, Chip, Rise, Stagger } from '@/components/ui'
import { CARD_RULE, SAMPLE_CARDS, cardIsSafe, loadCustomCards, saveCustomCard, type StakeholderCard } from '@/lib/cards'

const empty = { archetype: '', wants: '', openWith: '', avoid: '' }

export default function StakeholderCards() {
  const [custom, setCustom] = useState<StakeholderCard[]>([])
  const [form, setForm] = useState(empty)
  const [agreed, setAgreed] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => { setCustom(loadCustomCards()) }, [])
  const cards = [...custom, ...SAMPLE_CARDS]

  function add() {
    const blob = `${form.archetype} ${form.wants} ${form.openWith} ${form.avoid}`
    const safe = cardIsSafe(blob)
    if (!form.archetype.trim() || !form.wants.trim()) {
      setError('Name the role, and what they want first.')
      return
    }
    if (!agreed || !safe.ok) {
      setError(safe.ok ? CARD_RULE : safe.reason)
      return
    }
    const card: StakeholderCard = { id: `mine-${Date.now()}`, ...form, custom: true }
    setCustom(saveCustomCard(card))
    setForm(empty)
    setAgreed(false)
    setError('')
  }

  return (
    <Stagger className="mx-auto max-w-3xl px-5 lg:px-10 pt-6 lg:pt-10 pb-8">
      <Rise><SubTabs group="learn" /></Rise>
      <Rise>
        <Chip tone="sun">Stakeholder cards</Chip>
        <h1 className="display text-4xl sm:text-5xl font-semibold mt-3">How this kind of room likes to be briefed.</h1>
        <p className="mt-3 rounded-2xl bg-sun-soft text-[#7A4E00] px-4 py-3 text-sm font-semibold">{CARD_RULE}</p>
      </Rise>
      <div className="mt-6 space-y-3">
        {cards.map((c) => (
          <Rise key={c.id}>
            <Card className="p-5">
              <div className="flex items-center justify-between gap-2"><h2 className="font-bold text-lg">{c.archetype}</h2>{c.custom && <Chip tone="sand">Yours</Chip>}</div>
              <p className="mt-2 text-sm"><b>They want </b>{c.wants}</p>
              <p className="mt-2 text-sm"><b>Open with </b>{c.openWith}</p>
              <p className="mt-2 text-sm text-ink-soft"><b className="text-ink">Skip </b>{c.avoid}</p>
            </Card>
          </Rise>
        ))}
      </div>
      <Rise className="mt-6">
        <Card className="p-5 sm:p-6">
          <h2 className="font-bold">Add a role, not a person</h2>
          {(['archetype', 'wants', 'openWith', 'avoid'] as const).map((field) => (
            <label key={field} className="block mt-3 text-sm font-semibold">
              {field === 'archetype' ? 'Role' : field === 'openWith' ? 'Open with' : field === 'wants' ? 'They want' : 'Skip'}
              <input value={form[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} className="mt-1 w-full rounded-2xl border-2 border-line h-11 px-3 font-normal outline-none focus:border-sun" />
            </label>
          ))}
          <label className="mt-4 flex items-start gap-2 text-sm">
            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-1" />
            <span>This card names a role. It does not name a real person, a client, or a company.</span>
          </label>
          {error && <p role="alert" className="mt-3 text-sm font-semibold text-coral-dark">{error}</p>}
          {custom.length === 0 && <p className="mt-3 text-sm text-ink-soft">No cards of your own yet. The samples above are enough to start.</p>}
          <Btn className="mt-4" onClick={add}>Save this card</Btn>
        </Card>
      </Rise>
    </Stagger>
  )
}
