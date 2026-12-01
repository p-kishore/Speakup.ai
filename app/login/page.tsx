'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { Btn, Logo } from '@/components/ui'
import { usePractice } from '@/components/practice'
import { createBrowserSupabase } from '@/lib/supabase/client'

export default function LoginPage() {
  const { configured, email, signOut, setGrammarEnabled, state, resetSample } = usePractice()
  const [address, setAddress] = useState('')
  const [note, setNote] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function magic(e: FormEvent) {
    e.preventDefault()
    const supabase = createBrowserSupabase()
    if (!supabase) {
      setNote('Add your Supabase URL and publishable key to enable sign-in. Demo mode already works without them.')
      return
    }
    setBusy(true)
    const { error } = await supabase.auth.signInWithOtp({
      email: address.trim(),
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    })
    setBusy(false)
    setNote(error ? error.message : 'Check your inbox for the magic link.')
  }

  async function google() {
    const supabase = createBrowserSupabase()
    if (!supabase) {
      setNote('Google sign-in needs Supabase Auth with the Google provider turned on.')
      return
    }
    setBusy(true)
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
    if (error) {
      setBusy(false)
      setNote(error.message)
    }
  }

  return (
    <div className="min-h-screen px-5 py-8">
      <div className="mx-auto max-w-lg">
        <Link href="/" aria-label="Home"><Logo /></Link>
        <h1 className="display text-4xl sm:text-5xl font-semibold mt-8">Save your practice.</h1>
        <p className="text-ink-soft text-lg mt-3">Magic link or Google. Your recordings stay in a private bucket, and every row is limited to you.</p>

        {email ? (
          <div className="mt-8 rounded-[28px] bg-white border border-line shadow-soft p-6">
            <div className="text-sm font-bold text-ink-mute">Signed in</div>
            <div className="text-xl font-semibold mt-1">{email}</div>
            <Btn className="mt-5" variant="white" onClick={() => void signOut()}>Sign out</Btn>
          </div>
        ) : (
          <form onSubmit={(e) => void magic(e)} className="mt-8 rounded-[28px] bg-white border border-line shadow-soft p-6 space-y-3">
            <label htmlFor="email" className="text-sm font-bold">Email</label>
            <input id="email" type="email" required value={address} onChange={(e) => setAddress(e.target.value)} placeholder="you@company.com" autoComplete="email" className="w-full h-12 rounded-2xl border-2 border-line px-4 outline-none focus:border-coral" />
            <Btn type="submit" className="w-full" disabled={busy}>{busy ? 'Sending…' : 'Email me a link'}</Btn>
            <Btn type="button" variant="white" className="w-full" onClick={() => void google()} disabled={busy}>Continue with Google</Btn>
            {!configured && <p className="text-sm text-ink-soft">No Supabase keys in this environment. The app is in demo mode and keeps practice on this device.</p>}
          </form>
        )}

        {note && <p role="status" className="mt-4 rounded-2xl bg-sand px-4 py-3 text-sm font-semibold">{note}</p>}

        <div className="mt-8 rounded-[28px] bg-white border border-line p-6 space-y-4">
          <div className="font-bold">On this device</div>
          <label className="flex items-center justify-between gap-3 text-sm font-semibold">
            Grammar notes after drills
            <input type="checkbox" checked={state.profile.grammarEnabled} onChange={(e) => setGrammarEnabled(e.target.checked)} />
          </label>
          <p className="text-sm text-ink-soft">{state.sample ? 'You are in the sample workspace, with Asha’s eight weeks, so the product has a story on day one.' : 'This workspace is yours. Charts only use sessions you have actually done.'}</p>
          <Btn variant="white" onClick={() => { if (state.sample || window.confirm('Replace this workspace with the sample one? Practice saved on this device will be cleared.')) resetSample() }}>Restore the sample workspace</Btn>
        </div>
        <Link href="/today" className="inline-block mt-6 text-sm font-bold text-coral-dark">Back to today</Link>
      </div>
    </div>
  )
}
