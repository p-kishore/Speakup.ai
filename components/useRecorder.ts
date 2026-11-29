'use client'

import { useEffect, useRef, useState } from 'react'

type Phase = 'idle' | 'recording' | 'denied' | 'unsupported' | 'error'

export interface RecorderStop {
  blob: Blob | null
  transcript: string
  duration: number
}

interface Recog {
  continuous: boolean
  interimResults: boolean
  lang: string
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal?: boolean }> }) => void) | null
  onerror: (() => void) | null
  start: () => void
  stop: () => void
}

export function useRecorder() {
  const [phase, setPhase] = useState<Phase>('idle')
  const [seconds, setSeconds] = useState(0)
  const [levels, setLevels] = useState<number[]>([])
  const [live, setLive] = useState('')
  const [error, setError] = useState<string | null>(null)
  const elapsed = useRef(0)
  const startedAt = useRef(0)
  const liveRef = useRef('')
  const chunks = useRef<Blob[]>([])
  const recRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const recogRef = useRef<Recog | null>(null)
  const audioRef = useRef<AudioContext | null>(null)
  const raf = useRef(0)
  const timer = useRef<number | undefined>(undefined)
  const alive = useRef(true)
  const generation = useRef(0)

  useEffect(() => () => { alive.current = false; cleanup() }, [])

  function cleanup() {
    cancelAnimationFrame(raf.current)
    if (timer.current) window.clearInterval(timer.current)
    timer.current = undefined
    try { recogRef.current?.stop() } catch { /* noop */ }
    recogRef.current = null
    const rec = recRef.current
    recRef.current = null
    if (rec && rec.state !== 'inactive') {
      try { rec.onstop = null; rec.stop() } catch { /* already stopped */ }
    }
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    const ctx = audioRef.current
    audioRef.current = null
    void ctx?.close().catch(() => {})
  }

  async function start() {
    const mine = ++generation.current
    cleanup()
    setError(null)
    setLive('')
    liveRef.current = ''
    elapsed.current = 0
    startedAt.current = performance.now()
    setSeconds(0)
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setPhase('unsupported')
      setError('This browser cannot open a microphone. You can still play a sample take.')
      return false
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
      if (!alive.current || mine !== generation.current) {
        stream.getTracks().forEach((t) => t.stop())
        return false
      }
      streamRef.current = stream
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (Ctx) {
        const ctx = new Ctx()
        audioRef.current = ctx
        const src = ctx.createMediaStreamSource(stream)
        const analyser = ctx.createAnalyser()
        analyser.fftSize = 256
        src.connect(analyser)
        const data = new Uint8Array(analyser.frequencyBinCount)
        const tick = () => {
          analyser.getByteFrequencyData(data)
          const bars = 40
          const step = Math.max(1, Math.floor(data.length / bars))
          const next: number[] = []
          for (let i = 0; i < bars; i++) {
            let sum = 0
            for (let j = 0; j < step; j++) sum += data[i * step + j] || 0
            next.push(Math.min(1, (sum / step) / 160))
          }
          setLevels(next)
          raf.current = requestAnimationFrame(tick)
        }
        raf.current = requestAnimationFrame(tick)
      }
      const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find((t) => MediaRecorder.isTypeSupported(t))
      const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined)
      chunks.current = []
      rec.ondataavailable = (e) => { if (e.data.size) chunks.current.push(e.data) }
      rec.start(250)
      recRef.current = rec
      const SR = (window as unknown as { SpeechRecognition?: new () => Recog; webkitSpeechRecognition?: new () => Recog }).SpeechRecognition
        || (window as unknown as { webkitSpeechRecognition?: new () => Recog }).webkitSpeechRecognition
      if (SR) {
        const r = new SR()
        r.continuous = true
        r.interimResults = true
        r.lang = 'en-US'
        r.onresult = (ev) => {
          let t = ''
          for (let i = 0; i < ev.results.length; i++) t += `${ev.results[i][0]?.transcript || ''} `
          liveRef.current = t.trim()
          setLive(liveRef.current)
        }
        r.onerror = () => { /* browser speech is optional */ }
        try { r.start() } catch { /* another recogniser may be running */ }
        recogRef.current = r
      }
      timer.current = window.setInterval(() => {
        elapsed.current += 1
        setSeconds(elapsed.current)
      }, 1000)
      setPhase('recording')
      return true
    } catch (e) {
      const name = e instanceof DOMException ? e.name : ''
      const denied = name === 'NotAllowedError' || name === 'PermissionDeniedError'
      setPhase(denied ? 'denied' : 'error')
      setError(denied
        ? 'Microphone permission is blocked. Allow it in the browser bar, or play a sample take.'
        : 'The microphone could not start. Check that no other app is using it, or play a sample take.')
      cleanup()
      return false
    }
  }

  function stop(): Promise<RecorderStop> {
    const duration = startedAt.current ? Math.max(0, (performance.now() - startedAt.current) / 1000) : elapsed.current
    const transcript = liveRef.current
    return new Promise((resolve) => {
      const rec = recRef.current
      const finish = (blob: Blob | null) => {
        cleanup()
        setPhase('idle')
        setLevels([])
        resolve({ blob, transcript, duration: Math.round(duration * 10) / 10 })
      }
      if (!rec || rec.state === 'inactive') {
        finish(null)
        return
      }
      rec.onstop = () => {
        const blob = chunks.current.length ? new Blob(chunks.current, { type: rec.mimeType || 'audio/webm' }) : null
        finish(blob)
      }
      try { rec.stop() } catch { finish(null) }
    })
  }

  return { phase, seconds, levels, live, error, start, stop, setError, setPhase }
}

export async function transcribeTake(stop: RecorderStop) {
  const form = new FormData()
  if (stop.blob) form.append('audio', stop.blob, 'take.webm')
  form.append('transcript', stop.transcript)
  form.append('duration', String(stop.duration))
  try {
    const res = await fetch('/api/transcribe', { method: 'POST', body: form })
    if (!res.ok) return { text: stop.transcript, words: [], source: 'browser' as const, durationSec: stop.duration }
    return await res.json() as { text: string; words: { word: string; start: number; end: number }[]; source: 'ai' | 'browser' | 'empty'; durationSec: number }
  } catch {
    return { text: stop.transcript, words: [], source: 'browser' as const, durationSec: stop.duration }
  }
}
