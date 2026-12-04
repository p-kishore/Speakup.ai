'use client'

import { useState } from 'react'
import { Mic } from 'lucide-react'
import { Btn } from '@/components/ui'
import { useRecorder } from '@/components/useRecorder'
import { checkReadback, clipById } from '@/lib/readback'
import { speak } from '@/lib/speech'

export function ReadbackPanel({ clipId, heard }: { clipId: string; heard: boolean }) {
  const key = clipById(clipId)
  const rec = useRecorder()
  const [typed, setTyped] = useState('')
  const [said, setSaid] = useState('')
  const result = said ? checkReadback(said, key) : null

  async function onMic() {
    if (rec.phase === 'recording') {
      const take = await rec.stop()
      const text = (take.transcript || '').trim()
      setSaid(text)
      setTyped(text)
      if (!text) rec.setError('Nothing came through. Type the confirmation.')
      return
    }
    await rec.start()
  }

  return (
    <div className="mt-5 rounded-3xl border border-line bg-cream p-4 sm:p-5">
      <div className="text-xs font-bold uppercase tracking-[0.14em] text-iris">Read it back</div>
      <p className="mt-1 text-sm text-ink-soft">Say the number, the date, and who owns it. Start with “Just to confirm.”</p>
      {!heard && <p className="mt-3 text-sm font-semibold" role="status">Play the clip first. If sound is unavailable, reveal the transcript, then confirm it in your own words.</p>}
      {heard && (
        <div className="mt-3 space-y-3">
          <label className="sr-only" htmlFor={`readback-${clipId}`}>Your confirmation</label>
          <textarea id={`readback-${clipId}`} value={typed} onChange={(e) => setTyped(e.target.value)} rows={2} className="w-full rounded-2xl border-2 border-line bg-white p-3 outline-none focus:border-iris" placeholder="Just to confirm, …" />
          <div className="flex flex-wrap gap-2">
            <Btn size="sm" onClick={() => setSaid(typed.trim())}>Check</Btn>
            <button type="button" onClick={() => void onMic()} className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 h-11 text-sm font-semibold" aria-label={rec.phase === 'recording' ? 'Stop and check' : 'Speak the confirmation'}>
              <Mic size={15} /> {rec.phase === 'recording' ? 'Stop' : 'Speak it'}
            </button>
          </div>
          {rec.error && <p role="alert" className="text-sm font-semibold text-coral-dark">{rec.error} You can type the line.</p>}
          <p className="text-xs text-ink-mute">Speech recognition may send audio to a server. You can always type.</p>
          {result && (
            <div role="status" className="rounded-2xl bg-white border border-line p-4">
              <ul className="space-y-1 text-sm">
                {result.hits.map((h) => <li key={h.label}><span className={h.found ? 'text-mint font-bold' : 'text-coral-dark font-bold'}>{h.found ? 'Heard' : 'Missing'}</span> · {h.label}</li>)}
              </ul>
              <p className="mt-2 text-sm text-ink-soft">{result.repair}</p>
              {!result.confirmed && <Btn size="sm" variant="white" className="mt-3" onClick={() => speak(result.repair)}>Hear the repair</Btn>}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
