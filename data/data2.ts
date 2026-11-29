// New features (v2). All data is fictional demo data, except video IDs/titles/channels, which are real public YouTube videos verified via oEmbed.
import type { Params, Screen } from '@/lib/types'

export type Tone = 'coral' | 'iris' | 'mint' | 'sun'

/* ---------- Grammar coach ---------- */
export interface Fix { id: string; cat: string; tone: Tone; said: string; wrong: string; instead: string; right: string; why: string; from: string }
// `wrong`/`right` are the exact substrings to highlight inside `said`/`instead`.
export const fixes: Fix[] = [
  { id: 'g1', cat: 'Tense', tone: 'coral', said: 'We have completed the data mapping last week.', wrong: 'have completed', instead: 'We completed the data mapping last week.', right: 'completed', why: 'A finished time like “last week” takes the simple past. Save “have completed” for no time, or “so far”.', from: 'Steering update drill · Mon' },
  { id: 'g2', cat: 'Articles', tone: 'iris', said: 'We need decision on test environment by Thursday.', wrong: 'need decision on test environment', instead: 'We need a decision on the test environment by Thursday.', right: 'need a decision on the test environment', why: '“A” for one of many (a decision), “the” for the one you both know (the test environment).', from: 'Rehearsal with Eleanor · Sun' },
  { id: 'g3', cat: 'Prepositions', tone: 'mint', said: 'Let’s discuss about the risks first.', wrong: 'discuss about', instead: 'Let’s discuss the risks first.', right: 'discuss', why: '“Discuss” already means “talk about”, so it takes no “about”. Same for “explain” and “mention”.', from: 'Daily drill · Sat' },
  { id: 'g4', cat: 'International phrasing', tone: 'sun', said: 'I will revert back by EOD.', wrong: 'revert back by EOD', instead: 'I’ll get back to you by 5 pm UK time.', right: 'get back to you by 5 pm UK time', why: 'Outside South Asia, “revert” usually means “return to an earlier state”. And “EOD” is ambiguous across time zones: name the zone.', from: 'Client status call rehearsal · Fri' },
  { id: 'g5', cat: 'International phrasing', tone: 'sun', said: 'Can we prepone Thursday’s call?', wrong: 'prepone', instead: 'Can we move Thursday’s call earlier?', right: 'move Thursday’s call earlier', why: '“Prepone” is common in India but rarely understood in London or Chicago. “Bring forward” or “move earlier” always lands.', from: 'Delivery sync drill · Thu' },
  { id: 'g6', cat: 'Softening', tone: 'coral', said: 'You are wrong about the timeline.', wrong: 'You are wrong about', instead: 'I see the timeline a little differently.', right: 'I see the timeline a little differently', why: 'Disagree with the idea, not the person. “I see it differently” keeps the point firm and the relationship warm.', from: 'Push-back scenario · Wed' },
  { id: 'g7', cat: 'Tense', tone: 'coral', said: 'I am having a doubt on slide four.', wrong: 'am having a doubt on', instead: 'I have a question about slide four.', right: 'have a question about', why: '“Have” for owning something isn’t used in -ing form. And in international English a “doubt” sounds like distrust, so say “question”.', from: 'Steering update drill · Tue' },
]
export const grammarPatterns = [
  { cat: 'Tense', n: 7, trend: -3 }, { cat: 'Articles', n: 5, trend: -1 }, { cat: 'Prepositions', n: 3, trend: -2 }, { cat: 'International phrasing', n: 4, trend: 0 }, { cat: 'Softening', n: 2, trend: -1 },
]
export interface MicroQ { q: string; opts: string[]; a: number; why: string }
export const microDrill: MicroQ[] = [
  { q: 'We ___ the vendor yesterday about the delay.', opts: ['have called', 'called', 'were calling'], a: 1, why: '“Yesterday” is a finished time, so use the simple past.' },
  { q: 'Could you send me ___ updated plan before ___ call?', opts: ['an · the', 'the · a', '— · —'], a: 0, why: '“An” before a vowel sound (updated). “The call” is the one you both know.' },
  { q: 'Which sounds best to a UK director?', opts: ['Kindly do the needful.', 'Could you approve the budget by Thursday?', 'Please revert ASAP.'], a: 1, why: 'A specific ask with a date beats a polite but vague formula.' },
  { q: 'Pick the softer disagreement:', opts: ['That won’t work.', 'I’m not sure that will work, because…', 'No, that’s wrong.'], a: 1, why: 'A softener plus a reason keeps your point and keeps the room open.' },
  { q: 'Let’s ___ the open risks.', opts: ['discuss about', 'discuss', 'discuss on'], a: 1, why: '“Discuss” takes a direct object, with no preposition.' },
]

/* ---------- Video techniques library ---------- */
export interface Video {
  id: string; yt: string; title: string; speaker: string; channel: string; length: string; tag: string; tone: Tone
  technique: string; summary: string; points: string[]; drill: { label: string; to: Screen; params?: Params }
}
// Every `yt` id below was verified with https://www.youtube.com/oembed on 29 Nov 2026. Played only via youtube-nocookie.com embeds.
export const videos: Video[] = [
  { id: 'treasure', yt: 'eIho2S0ZahI', title: 'How to speak so that people want to listen', speaker: 'Julian Treasure', channel: 'TED', length: '9:58', tag: 'Voice', tone: 'coral',
    technique: 'Use your vocal toolbox', summary: 'Your voice has controls you can practise: register, timbre, prosody, pace, pitch and volume. Silence is a tool too.',
    points: ['Avoid the habits that make people stop listening, such as complaining, excuses and exaggeration.', 'Stand on honesty, authenticity and integrity (his HAIL idea).', 'Vary pace, pitch and volume on purpose, and pause before the key line.'], drill: { label: 'Practise pace and pausing', to: 'session' } },
  { id: 'abrahams', yt: 'HAnw168huqA', title: 'Think Fast, Talk Smart: Communication Techniques', speaker: 'Matt Abrahams', channel: 'Stanford Graduate School of Business', length: '58:20', tag: 'Structure', tone: 'iris',
    technique: 'What? So what? Now what?', summary: 'For spontaneous answers, use a simple three-step structure: what it is, why it matters, what happens next.',
    points: ['Treat anxiety as normal and manage it, rather than trying to remove it.', 'Reframe a hard question as a conversation, not a test.', 'Lean on structures like What, So what, Now what.'], drill: { label: 'Try it in the 30-second drill', to: 'elevator' } },
  { id: 'winston', yt: 'Unzc731iCUY', title: 'How to Speak', speaker: 'Patrick Winston', channel: 'MIT OpenCourseWare', length: '1:03:42', tag: 'Structure', tone: 'mint',
    technique: 'Open with a promise, close with contributions', summary: 'Start by telling people what they will know at the end. Finish by listing what you contributed, not with “thank you”.',
    points: ['Open with an empowerment promise.', 'Cycle back to your key idea several times.', 'End on your contributions, so the last slide works hard.'], drill: { label: 'Practise your opening line', to: 'elevator' } },
  { id: 'vinh-structure', yt: 'WVxCGgmmOmY', title: 'Communication Is Hard Until You Structure Your Thinking First!', speaker: 'Vinh Giang', channel: 'Vinh Giang', length: '28:57', tag: 'Structure', tone: 'coral',
    technique: 'Structure your thinking before you speak', summary: 'Clear speech comes from clear thinking. Decide your point first, then pick a simple structure to carry it.',
    points: ['Know your one point before you open your mouth.', 'Choose a structure that suits the moment.', 'Practise it out loud until it feels natural.'], drill: { label: 'Open the Answer-first lesson', to: 'framework', params: { framework: 'bluf' } } },
  { id: 'vinh-13', yt: 'g0kzHjmvuYQ', title: '13 Years of Communication Skills Knowledge in 53 minutes', speaker: 'Vinh Giang', channel: 'Vinh Giang', length: '53:17', tag: 'Voice', tone: 'sun',
    technique: 'Vocal variety: rate, volume, pitch, pause', summary: 'Treat your voice like an instrument. Changing rate, volume, pitch and pauses keeps people with you.',
    points: ['Record yourself and listen back. It is uncomfortable, and it works.', 'Slow down for the important sentence.', 'Use a pause instead of a filler.'], drill: { label: 'Do today’s warm-up', to: 'session' } },
  { id: 'hbr', yt: 'DxltqkgIN5k', title: 'To Sound Like a Leader, Think About What You Say, and How and When You Say It', speaker: 'Harvard Business Review', channel: 'Harvard Business Review', length: '3:27', tag: 'Presence', tone: 'iris',
    technique: 'What, how, and when', summary: 'Sounding like a leader is about what you say, how you say it, and when you say it in the meeting.',
    points: ['Decide the one message the room needs.', 'Deliver it calmly and concisely.', 'Pick your moment instead of filling every silence.'], drill: { label: 'Make a sentence sound senior', to: 'senior' } },
  { id: 'headlee', yt: 'R1vskiVDwl4', title: '10 ways to have a better conversation', speaker: 'Celeste Headlee', channel: 'TED', length: '11:44', tag: 'Listening', tone: 'iris',
    technique: 'Listen to understand, then be brief', summary: 'Better conversations come from listening to understand, asking open questions, and keeping your own turns short.',
    points: ['Don’t multitask. Be fully in the conversation.', 'Ask open questions: who, what, when, where, why, how.', 'Stay out of the weeds and be brief.'], drill: { label: 'Train your listening', to: 'accent' } },
  { id: 'anderson', yt: '-FOCpMAww28', title: 'TED’s secret to great public speaking', speaker: 'Chris Anderson', channel: 'TED', length: '7:57', tag: 'Structure', tone: 'mint',
    technique: 'One idea, built step by step', summary: 'Pick a single idea and build it in your listener’s mind using concepts they already know.',
    points: ['Limit your talk to one major idea.', 'Give people a reason to care first.', 'Build the idea with familiar concepts and examples.'], drill: { label: 'Try the 30-second drill', to: 'elevator' } },
  { id: 'phillips', yt: 'Iwpi1Lm6dFo', title: 'How to avoid death by PowerPoint', speaker: 'David JP Phillips', channel: 'TEDx Talks', length: '20:31', tag: 'Slides', tone: 'sun',
    technique: 'One message per slide', summary: 'Each slide should carry one message, with few objects on it, so people listen to you instead of reading.',
    points: ['One message per slide.', 'Keep the number of objects low (he suggests six at most).', 'Use size and contrast to guide the eye.'], drill: { label: 'Prep Thursday’s steering deck', to: 'prep' } },
  { id: 'sinek', yt: 'qp0HIF3SfI4', title: 'How great leaders inspire action', speaker: 'Simon Sinek', channel: 'TED', length: '18:35', tag: 'Presence', tone: 'coral',
    technique: 'Start with why', summary: 'The Golden Circle: say why it matters, then how, then what. People act on purpose before features.',
    points: ['Open with the purpose, not the task list.', 'Then explain how you will do it.', 'Finish with what you need.'], drill: { label: 'Open the PREP lesson', to: 'framework', params: { framework: 'prep' } } },
]
export const videoTags = ['All', 'Structure', 'Voice', 'Presence', 'Listening', 'Slides']

/* ---------- Say it senior ---------- */
export interface Rewrite { id: string; label: string; before: string; after: string; changes: { k: string; tone: Tone }[] }
export const rewrites: Rewrite[] = [
  { id: 'r1', label: 'Status update', before: 'So basically I think we might be slightly delayed, because there were some issues with the test environment, so maybe we can try to push the date a little bit if that’s okay.',
    after: 'We’ll move go-live by one week, to 5 December. The test environment failed on Tuesday. I need your approval today to keep the new date.',
    changes: [{ k: 'Answer first', tone: 'coral' }, { k: '3 hedges removed', tone: 'iris' }, { k: 'Specific date', tone: 'mint' }, { k: 'Clear ask', tone: 'sun' }] },
  { id: 'r2', label: 'Asking for help', before: 'Sorry to disturb, kindly do the needful regarding the access request at the earliest.',
    after: 'Could you approve my access request by 3 pm today? It’s blocking Thursday’s test run.',
    changes: [{ k: 'Direct ask', tone: 'coral' }, { k: 'No apology opener', tone: 'iris' }, { k: 'Deadline with time', tone: 'mint' }, { k: 'Why it matters', tone: 'sun' }] },
  { id: 'r3', label: 'Disagreeing', before: 'No, I don’t think that will work, the team cannot do that by the 15th.',
    after: 'I see the risk differently. We can deliver the core reports by the 15th and the rest by the 22nd. Would that work for you?',
    changes: [{ k: 'Softened, still firm', tone: 'coral' }, { k: 'Offers an option', tone: 'mint' }, { k: 'Ends with a question', tone: 'iris' }] },
]
export const emailSample = `Hi Eleanor,

Further to our discussion, please find below the update on the migration. The data mapping has been completed. Testing is currently at 70% and we are facing some issues in the test environment which may impact the timeline. We would require an additional environment to be provisioned in order to meet the 28th November date. Kindly let us know your approval at the earliest.

Regards,
Asha`
export const spokenBeats = [
  { k: 'Headline', t: 'We can still hit the 28th, / if we get one more test environment.' },
  { k: 'Why', t: 'Mapping is **done**. / Testing is at **seventy** percent, / and the current environment keeps failing.' },
  { k: 'Ask', t: 'Can you approve the extra environment / by **Thursday**?' },
]

/* ---------- Culture-calibrated pushback ---------- */
export interface Culture {
  id: string; flag: string; name: string; who: string; style: string; scale: { direct: number; context: number }; tone: Tone
  decode: { say: string; mean: string }[]
  prompt: string; options: { t: string; good: boolean; why: string }[]; phrase: string
}
export const cultures: Culture[] = [
  { id: 'uk', flag: 'UK', name: 'British meeting norms', who: 'Eleanor · Programme Director, London', style: 'Often indirect. Disagreement comes wrapped in politeness and understatement.', scale: { direct: 30, context: 70 }, tone: 'coral',
    decode: [{ say: '“That’s an interesting idea.”', mean: 'Often: I’m not convinced.' }, { say: '“With the greatest respect…”', mean: 'Often: I disagree strongly.' }, { say: '“Perhaps we could consider…”', mean: 'Often: please do this.' }],
    prompt: 'Eleanor: “It’s an interesting plan. I do wonder whether the 28th is a touch ambitious?”',
    options: [{ t: 'Thanks! Yes, it’s ambitious but we’ll manage.', good: false, why: 'She’s signalling real doubt. Treating it as a compliment misses the message.' }, { t: 'That’s a fair challenge. The 28th holds if we get the extra environment by Thursday. Shall I walk you through the risk?', good: true, why: 'You read the understatement, acknowledge it, and answer with the condition and an offer.' }, { t: 'No, it’s not ambitious at all.', good: false, why: 'Too blunt for a soft signal. It can sound defensive.' }],
    phrase: 'That’s a fair challenge. Here’s what it depends on…' },
  { id: 'us', flag: 'US', name: 'American meeting norms', who: 'Mike · VP Operations, Chicago', style: 'Often direct and upbeat. People expect the bottom line fast and a clear owner.', scale: { direct: 70, context: 30 }, tone: 'iris',
    decode: [{ say: '“Let’s take this offline.”', mean: 'Not now. Move on.' }, { say: '“Walk me through it.”', mean: 'Be quick, I want to test it.' }, { say: '“That’s great, but…”', mean: 'The “but” is the message.' }],
    prompt: 'Mike: “Bottom line, can we hit the 15th or not?”',
    options: [{ t: 'Well, there are several factors we should consider before…', good: false, why: 'He asked for the bottom line. Context first loses him.' }, { t: 'Not the full scope. We can hit the 15th for the core reports, and the rest by the 22nd. I’d recommend that.', good: true, why: 'Answer first, an option, and a recommendation. That’s what “bottom line” asks for.' }, { t: 'Yes, definitely, no problem.', good: false, why: 'Overpromising to sound positive will hurt you on the 15th.' }],
    phrase: 'Short answer: not all of it. Here’s what I recommend…' },
  { id: 'de', flag: 'DE', name: 'German meeting norms', who: 'Jonas · Engineering Lead, Berlin', style: 'Often direct and precise. Facts and accuracy matter more than softening.', scale: { direct: 85, context: 20 }, tone: 'mint',
    decode: [{ say: '“This is not correct.”', mean: 'A factual point, not a personal attack.' }, { say: '“We need to check this.”', mean: 'Bring data before we decide.' }, { say: 'Silence after your proposal', mean: 'Thinking it through, not rejecting it.' }],
    prompt: 'Jonas: “This estimate is not correct. Integration testing needs eight days, not five.”',
    options: [{ t: 'So sorry, you are absolutely right, I apologise…', good: false, why: 'Over-apologising adds noise. He wants the corrected number and a plan.' }, { t: 'Understood. With eight days we land on the 3rd. Can we start two test streams in parallel to recover three days?', good: true, why: 'Accept the fact, restate the impact precisely, and propose a concrete fix.' }, { t: 'I think five is fine, let’s keep it.', good: false, why: 'Disagreeing without data won’t persuade a precision-first room.' }],
    phrase: 'Understood. With that number, the impact is… I propose…' },
  { id: 'jp', flag: 'JP', name: 'Japanese meeting norms', who: 'Kenji · Client Sponsor, Tokyo', style: 'Often high-context. “Yes” can mean “I hear you”, and decisions may happen before or after the meeting.', scale: { direct: 20, context: 90 }, tone: 'sun',
    decode: [{ say: '“We will consider it.”', mean: 'Often: probably not, or not yet.' }, { say: '“That may be difficult.”', mean: 'Often: no.' }, { say: 'A long pause', mean: 'Respectful thinking. Don’t rush to fill it.' }],
    prompt: 'Kenji: “Thank you. The new date… may be a little difficult for our side.”',
    options: [{ t: 'Great, so we’re agreed on the new date!', good: false, why: '“May be difficult” is usually a no. Pushing for agreement risks losing trust.' }, { t: 'Thank you for telling me. Could we look at which part is hardest for your team, and I’ll send two options tomorrow?', good: true, why: 'You hear the “no”, keep face on both sides, and move the decision to a follow-up.' }, { t: 'Why is it difficult? We need a yes today.', good: false, why: 'Direct pressure in the room can feel confrontational.' }],
    phrase: 'Thank you for sharing that. Could we explore which part is hardest?' },
]

/* ---------- 30-second explainer ---------- */
export const elevatorPrompts = [
  { id: 'e1', who: 'A new CFO you meet in the lift', ask: 'Explain the migration programme and why it matters to finance.' },
  { id: 'e2', who: 'Eleanor, two minutes before steering', ask: 'Give her the one thing she must decide today.' },
  { id: 'e3', who: 'A client VP who joined late', ask: 'Catch Mike up on the last 20 minutes.' },
]
export const elevatorResult = { secs: 28, words: 71, answerAt: 5, fillers: 1, beats: [{ k: 'Headline', from: 0, to: 6, tone: 'coral' as Tone }, { k: 'Why it matters', from: 6, to: 19, tone: 'iris' as Tone }, { k: 'The ask', from: 19, to: 28, tone: 'mint' as Tone }] }

/* ---------- Before vs after ---------- */
export const compareClips = {
  prompt: 'Give Eleanor a 45-second status update on the migration.',
  before: { date: 'Week 1 · 5 Oct', text: 'So, um, basically we started with the data mapping and, uh, that took some time, and then the test environment had, like, some issues, so I think maybe we might be slightly late, um, but we are trying our best.', fillers: ['um,', 'uh,', 'like,', 'basically', 'um,'] },
  after: { date: 'Week 8 · 23 Nov', text: 'We’ll hit the 28th if you approve one extra test environment by Thursday. Mapping is done. Testing is at seventy percent. The only risk is the environment, and that’s the decision I need today.', fillers: [] as string[] },
  metrics: [
    { k: 'Time to the answer', a: '41 s', b: '4 s', good: true },
    { k: 'Fillers per minute', a: '9.2', b: '1.1', good: true },
    { k: 'Pace', a: '182 wpm', b: '148 wpm', good: true },
    { k: 'Deliberate pauses', a: '1', b: '6', good: true },
    { k: 'Structure', a: '34', b: '78', good: true },
  ],
}
