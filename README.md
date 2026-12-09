# Speakup

Speakup is a daily practice coach for consultants and other professionals who speak with stakeholders in other countries. The stance is **clarity, not accent erasure**. You will never see an accent score. Pace, fillers, pauses and the rest are labelled **delivery signals**.

The interface follows the approved prototype: cream `#FBF6EE`, ink `#1E1A16`, coral `#F4623A`, iris `#5B4BF0`, mint `#1FA67A`, sun `#FFB938`, Fraunces for headings and Inter for UI.

## Demo mode

With no environment variables the app builds, runs and deploys.

- Auth is skipped. Practice is stored in `localStorage` under `speakup.v1`.
- The first visit opens a **sample workspace** (Asha, eight weeks) so every screen has a story. Onboarding replaces it with your own workspace. Restore the sample from **Account**.
- Scoring of pace, fillers and pauses is deterministic and runs in the app. Structure, conciseness, clarity, rewrites, prep plans and the stakeholder fall back to the same rubrics and canned lines when no model key is set.
- Listening clips and the stakeholder use the browser **Web Speech API** when it exists. Nothing is downloaded from YouTube or podcasts. Video talks play only from `youtube-nocookie.com` after you tap play.
- Your **recording and replay** stay in the browser. Speech recognition prefers an on-device recogniser when the browser already has one. Otherwise Chrome’s Web Speech API may send audio to a server. You can always type the turn instead.

## Scripts

```bash
npm install
npm run dev          # http://localhost:3000
npm test             # scoring and streak utilities
npm run typecheck
npm run lint
npm run build
```

## Environment

Copy `.env.example` to `.env.local`. Every key is optional.

| Variable | What it is for | Rough cost |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Free tier, then about $25/month |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Browser key (or the legacy anon key) | Included |
| `SUPABASE_SERVICE_ROLE_KEY` | Not used by the UI. Server-only if you add admin scripts | — |
| `AI_GATEWAY_API_KEY` | Vercel AI Gateway for the coach model | A few cents a session on `openai/gpt-5.4-mini` |
| `AI_MODEL` | Gateway model id. Default `openai/gpt-5.4-mini` | — |
| `OPENAI_API_KEY` | Direct OpenAI, used for the model if the gateway is unset, and for transcription and speech | Whisper about $0.006/min; mini TTS is a fraction of a cent per reply |
| `OPENAI_MODEL` | Direct chat model. Default `gpt-5.4-mini` | — |
| `OPENAI_TRANSCRIBE_MODEL` | Default `whisper-1` (word timestamps) | — |
| `OPENAI_TTS_MODEL` | Default `gpt-4o-mini-tts`, with an accent instruction | — |
| `AI_GATEWAY_BASE_URL` | Override for an OpenAI-compatible gateway | — |

On Vercel, the AI Gateway can also authenticate with OIDC (`VERCEL_OIDC_TOKEN`) so a separate gateway key is optional there. Prices move. Recheck the provider before you quote them.

### What the keys turn on

- **Supabase**: email magic link and Google sign-in, Postgres with row level security, private `recordings` bucket.
- **Gateway or `OPENAI_API_KEY`**: structure, conciseness, clarity, grammar notes, stakeholder replies, debriefs, “say it senior”, and meeting prep. Pace, fillers and pauses stay deterministic either way.
- **`OPENAI_API_KEY` or the gateway base URL**: transcription with word timestamps, and speech for the stakeholder and listening clips. Without them, the browser’s speech engine is used and pauses are estimated from the text.

## Supabase

1. Create a project (this repo does not create one).
2. Auth → Providers: enable Email and Google. Add redirect `https://YOUR_DOMAIN/auth/callback` and `http://localhost:3000/auth/callback`.
3. Apply the migration:

```bash
supabase link --project-ref YOUR_REF
supabase db push
```

Or paste `supabase/migrations/20261129000000_init.sql` into the SQL editor. It creates profiles, meetings, streaks, sessions, grammar notes, recordings metadata and listening attempts, enables RLS on all of them, and a private `recordings` storage bucket. A trigger in the `private` schema creates a profile when a user signs up.

## Deploy on Vercel

```bash
npx vercel
```

Add the env vars you want in the project settings, then redeploy. With none set, the production URL is the demo. `proxy.ts` refreshes the Supabase session when those keys exist.

## How a session is scored

From the transcript and word timestamps:

- **Pace** — words per minute.
- **Fillers** — um, uh, er, ah, erm, hmm, basically, actually, per minute.
- **Pauses** — gaps of 0.4s or more, turned into a 0–100 delivery signal. More deliberate pauses help, up to a point.
- **Structure, conciseness, clarity** — a rubric in demo mode, or the model with a JSON schema when a key is set. Clarity is intelligibility of the wording, never an accent.

Tests live in `lib/scoring.test.ts` and `lib/progress.test.ts`.

## Product map

| Route | What it is |
| --- | --- |
| `/` | Landing |
| `/onboarding` | Name, role, three meetings (who, country, purpose), goals, baseline recording |
| `/today` | Daily home, streak, next action |
| `/session` | 2 min warm-up, 5 min recorded drill, 3 min listen, one takeaway |
| `/practice` | Scenarios, culture drills, 30-second explain |
| `/practice/rehearsal` | Voice stakeholder: speak, transcribe, reply, playback, debrief |
| `/listen` | Accent comprehension with speed control |
| `/learn` | Eight frameworks, each with a practise button |
| `/learn/videos` | Ten talks, embed after tap, technique card |
| `/learn/grammar` | You said / say instead / why, plus a 90-second quiz |
| `/learn/senior` | Rewrite, and email-to-spoken |
| `/progress` | Streak, minutes, skill trends |
| `/progress/weekly` | Weekly report |
| `/progress/compare` | Before and after |
| `/prep` | Pre-meeting plan, including a pasted agenda |
| `/login` | Magic link, Google, grammar toggle, restore sample |

## Left out, or waiting on keys

- No paid signup was done from this repo. Transcription, speech and the model stay on the demo path until you add keys.
- Listening audio is synthesized. There is no library of licensed human recordings.
- YouTube ids are the ones verified on 29 Nov 2026. They are not rechecked on a schedule. If one stops embedding, hide that card.
- Weekly report copy in the sample workspace is the designed narrative. A fresh workspace shows your own counts; it does not email a report.
- Google sign-in needs the provider switched on in Supabase. The button explains that when the key is missing.
- Service-role access is not wired into the app. The browser uses the publishable key and RLS.
