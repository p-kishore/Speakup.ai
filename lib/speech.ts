export function speak(text: string, opts: { rate?: number; lang?: string; onend?: () => void } = {}) {
  try {
    const s = window.speechSynthesis
    if (!s) return false
    s.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.rate = opts.rate ?? 1
    u.lang = opts.lang ?? 'en-GB'
    const voices = s.getVoices?.() || []
    const lang = (opts.lang || 'en-GB').toLowerCase()
    const match = voices.find((v) => v.lang.toLowerCase() === lang) || voices.find((v) => v.lang.toLowerCase().startsWith(lang.slice(0, 2)))
    if (match) u.voice = match
    if (opts.onend) u.onend = opts.onend
    s.speak(u)
    return true
  } catch {
    return false
  }
}

export function stopSpeak() {
  try { window.speechSynthesis?.cancel() } catch { /* noop */ }
}

let currentAudio: HTMLAudioElement | null = null

export function stopPlayback() {
  stopSpeak()
  if (currentAudio) {
    currentAudio.pause()
    currentAudio.src = ''
    currentAudio = null
  }
}

/** Prefer server TTS when a key is configured. Otherwise use the browser voice. */
export async function playVoice(text: string, opts: { rate?: number; lang?: string; accent?: string; onend?: () => void } = {}) {
  stopPlayback()
  try {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, rate: opts.rate ?? 1, lang: opts.lang, accent: opts.accent }),
    })
    const type = res.headers.get('content-type') || ''
    if (res.ok && type.includes('audio')) {
      const url = URL.createObjectURL(await res.blob())
      const audio = new Audio(url)
      currentAudio = audio
      audio.onended = () => {
        URL.revokeObjectURL(url)
        opts.onend?.()
      }
      await audio.play()
      return true
    }
  } catch { /* fall through */ }
  return speak(text, opts)
}

export const ACCENT_LANG: Record<string, string> = {
  in: 'en-IN', uk: 'en-GB', ukn: 'en-GB', us: 'en-US', au: 'en-AU',
  sc: 'en-GB', ie: 'en-IE', de: 'en-GB', fr: 'en-GB', sg: 'en-SG', me: 'en-GB', mix: 'en-GB',
}

export const ACCENT_HINT: Record<string, string> = {
  in: 'Indian English',
  uk: 'Southern British English',
  ukn: 'Northern British English',
  us: 'General American English',
  au: 'Australian English',
  sc: 'Scottish English',
  ie: 'Irish English',
  de: 'English with a German accent',
  fr: 'English with a French accent',
  sg: 'Singaporean English',
  me: 'English as spoken in Dubai',
  mix: 'clear international English',
}
