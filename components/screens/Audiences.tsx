'use client'

import { useState } from 'react'
import { Mic, Volume2 } from 'lucide-react'
import { useNav } from '@/components/nav'
import SubTabs from '@/components/SubTabs'
import { useRecorder } from '@/components/useRecorder'
import { Btn, Card, Chip, Rise, Stagger, cx } from '@/components/ui'
import { LISTENERS, reshape, type ListenerStyle } from '@/lib/audiences'
import { speak } from '@/lib/speech'

const SAMPLE = 'I think maybe testing is a bit late. I need a decision by Thursday.'

export default function Audiences() {
  const { go } = useNav()
  const rec = useRecorder()
  const [text, setText] = useState(SAMPLE)
  const [style, setStyle] = useState<ListenerStyle>('us')
  const [busy, setBusy] = useState(false)
  const line = text.trim() ? reshape(text, style) : null

  async function onMic() {
    if (rec.phase === 'recording') {
      setBusy(true)
      const take = await rec.stop()
      setText((take.transcript || '').trim() || text)
      setBusy(false)
      if (!take.transcript) rec.setError('Nothing came through. Type the update.')
      return
    }
    await rec.start()
  }

  return (
    <Stagger className="mx-auto max-w-3xl px-5 lg:px-10 pt-6 lg:pt-10 pb-8">
      <Rise><SubTabs group="practice" /></Rise>
      <Rise>
        <Chip tone="iris">Same message, three rooms</Chip>
        <h1 className="display text-4xl sm:text-5xl font-semibold mt-3">One update. Shaped for the listener.</h1>
        <p className="text-ink-soft text-lg mt-2">These are tendencies, not a portrait of a country. Indian colleagues are the base. The others move directness, where the headline sits, and how much detail you keep.</p>
      </Rise>
      <Rise className="mt-6">
        <Card className="p-5 sm:p-6">
          <label className="text-sm font-bold" htmlFor="audience-update">Your update</label>
          <textarea id="audience-update" value={text} onChange={(e) => setText(e.target.value)} rows={4} className="mt-2 w-full rounded-2xl border-2 border-line p-3 outline-none focus:border-iris" placeholder="Paste or speak the update you would give" />
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => void onMic()} className="inline-flex items-center gap-2 rounded-full border border-line px-4 h-11 text-sm font-semibold">
              <Mic size={15} /> {rec.phase === 'recording' ? 'Stop' : 'Speak it'}
            </button>
            <button type="button" className="text-sm font-semibold text-ink-soft underline min-h-11" onClick={() => setText(SAMPLE)}>Use a sample</button>
          </div>
          {busy && <p className="mt-2 text-sm text-ink-mute" role="status">Reading what you said…</p>}
          {rec.error && <p role="alert" className="mt-2 text-sm font-semibold text-coral-dark">{rec.error} Type the update instead.</p>}
          <p className="mt-2 text-xs text-ink-mute">Speech recognition may send audio to a server. You can always type.</p>
          {!text.trim() && <p className="mt-4 text-sm text-ink-soft">Paste an update to see it reshaped. Nothing is sent away.</p>}
        </Card>
      </Rise>
      <Rise className="mt-4">
        <div className="flex gap-2 overflow-x-auto no-scrollbar" role="tablist" aria-label="Listener">
          {LISTENERS.map((l) => (
            <button key={l.id} type="button" role="tab" aria-selected={style === l.id} onClick={() => setStyle(l.id)} className={cx('rounded-full px-4 h-11 text-sm font-semibold whitespace-nowrap', style === l.id ? 'bg-ink text-cream' : 'bg-white border border-line')}>{l.label}</button>
          ))}
        </div>
      </Rise>
      {line && (
        <Rise className="mt-4">
          <Card className="p-5 sm:p-6">
            <div className="text-xs font-bold uppercase tracking-[0.14em] text-ink-mute">{line.label}</div>
            <p className="mt-2 text-sm text-ink-soft">{line.tendency}</p>
            {line.text ? <p className="mt-4 text-lg font-semibold leading-snug">{line.text}</p> : <p className="mt-4 text-sm font-semibold" role="status">{line.changes[0]?.why}</p>}
            <ul className="mt-4 space-y-2">
              {line.changes.map((c) => <li key={c.why} className="rounded-2xl bg-cream px-4 py-3 text-sm">{c.why}</li>)}
            </ul>
            {line.text && (
              <div className="mt-4 flex flex-wrap gap-2">
                <Btn variant="white" onClick={() => { if (!speak(line.text)) return }}><Volume2 size={16} /> Hear it</Btn>
                <Btn onClick={() => { try { sessionStorage.setItem('speakup.practise', line.text) } catch { /* private mode */ } go('elevator') }}>Practise saying it</Btn>
              </div>
            )}
          </Card>
        </Rise>
      )}
    </Stagger>
  )
}
