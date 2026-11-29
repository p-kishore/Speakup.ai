// All data below is fictional demo data for the design prototype.
export const user = { name: 'Asha', full: 'Asha Menon', role: 'Senior Consultant', company: 'Northbridge Advisory (demo)' }

export const meetings = [
  { id: 'm1', name: 'Weekly steering committee', who: 'Eleanor Whitcombe', title: 'Programme Director', country: 'UK', city: 'London', cadence: 'Thursdays 10:00' },
  { id: 'm2', name: 'Client status call', who: 'Mike Dawson', title: 'VP Operations', country: 'US', city: 'Chicago', cadence: 'Tuesdays 16:30' },
  { id: 'm3', name: 'Delivery sync', who: 'Jonas Keller', title: 'Engineering Lead', country: 'DE', city: 'Berlin', cadence: 'Daily 09:15' },
]

export interface Framework {
  id: string; name: string; short: string; use: string; time: string; mastery: number; tone: 'coral' | 'iris' | 'mint' | 'sun'
  steps: { k: string; t: string }[]; weak: string; strong: string; phrases: string[]; drill: string
}
export const frameworks: Framework[] = [
  { id: 'bluf', name: 'Answer first', short: 'BLUF / Pyramid', use: 'Executive updates, answering a direct question', time: '4 min', mastery: 58, tone: 'coral',
    steps: [{ k: 'Answer', t: 'Lead with the conclusion or decision in one sentence.' }, { k: 'Why', t: 'Give the two or three reasons that matter most.' }, { k: 'Detail', t: 'Offer evidence only if they ask for it.' }],
    weak: 'So, we started by looking at the data mapping, and then the test environment had some issues, and I think maybe we might miss the date…',
    strong: 'We will hit 28 November if you approve one extra test environment by Thursday. Two reasons: mapping is done, and testing is at 70%.',
    phrases: ['The short answer is…', 'My recommendation is…', 'Bottom line:', 'In one sentence:'],
    drill: 'Answer 3 surprise questions. Your first sentence must contain the answer. We time how many words it takes to reach it.' },
  { id: 'prep', name: 'PREP', short: 'Point · Reason · Example · Point', use: 'Opinions, recommendations', time: '5 min', mastery: 64, tone: 'iris',
    steps: [{ k: 'Point', t: 'State your view clearly.' }, { k: 'Reason', t: 'One reason, not five.' }, { k: 'Example', t: 'A concrete, recent example.' }, { k: 'Point', t: 'Restate the view and the ask.' }],
    weak: 'I feel like automation is probably good, there are lots of factors, it depends…',
    strong: 'I recommend automating invoice matching. It cuts cycle time. At Client X it saved 6 days a month. So: let us pilot it in Q1.',
    phrases: ['My view is…', 'The main reason is…', 'For example, at…', 'So my recommendation stands:'],
    drill: 'Give a 45-second opinion on a prompt. The scorer checks for all four beats in order.' },
  { id: 'star', name: 'STAR / CAR', short: 'Situation · Task · Action · Result', use: 'Experience questions, performance reviews', time: '5 min', mastery: 71, tone: 'mint',
    steps: [{ k: 'Situation', t: 'One sentence of context.' }, { k: 'Task', t: 'What you were responsible for.' }, { k: 'Action', t: 'What you did (the longest part).' }, { k: 'Result', t: 'A number or a visible outcome.' }],
    weak: 'We had a lot going on and I helped the team and it went well in the end.',
    strong: 'A go-live was slipping (S). I owned the recovery plan (T). I re-sequenced three workstreams and daily-stood-up (A). We launched 2 days early (R).',
    phrases: ['The situation was…', 'My role was…', 'What I did was…', 'As a result…'],
    drill: 'Tell a 60-second story from your last quarter. We flag missing results and vague actions.' },
  { id: 'ppf', name: 'Past · Present · Future', short: 'Where we were, are, and will be', use: 'Status updates, project handovers', time: '4 min', mastery: 77, tone: 'sun',
    steps: [{ k: 'Past', t: 'What was completed since last time.' }, { k: 'Present', t: 'Where things stand, RAG status first.' }, { k: 'Future', t: 'Next milestone, risks, and any ask.' }],
    weak: 'Yeah so there is a lot of stuff, testing, mapping, meetings with the vendor…',
    strong: 'Amber but recoverable. Done: mapping. Now: testing at 70%. Next: cutover 28 Nov, I need one decision from you.',
    phrases: ['Since we last spoke…', 'Right now we are…', 'Next, by Friday…', 'The one thing I need is…'],
    drill: 'Deliver a 60-second status. We check each time-zone is covered and the ask is explicit.' },
  { id: 'pia', name: 'Problem · Impact · Ask', short: 'Escalate without drama', use: 'Escalations and requests for decisions', time: '4 min', mastery: 39, tone: 'coral',
    steps: [{ k: 'Problem', t: 'What is wrong, in facts.' }, { k: 'Impact', t: 'What it costs: time, money, risk.' }, { k: 'Ask', t: 'The exact decision or help you need, with a deadline.' }],
    weak: 'We are having some challenges with the vendor, it is a bit tricky, maybe someone could look at it…',
    strong: 'The vendor missed two SLAs. That puts launch at risk by a week and about 40k. I need you to call their director by Wednesday.',
    phrases: ['The issue is…', 'This puts … at risk by…', 'What I need from you is…', 'By when: …'],
    drill: 'Escalate a blocker to a skeptical VP. Ask must land in the first 30 seconds.' },
  { id: 'aba', name: 'Acknowledge · Bridge · Answer', short: 'Handle tough questions', use: 'Hostile or loaded questions', time: '5 min', mastery: 46, tone: 'iris',
    steps: [{ k: 'Acknowledge', t: 'Name the concern without agreeing to the framing.' }, { k: 'Bridge', t: 'A short pivot: "What matters here is…"' }, { k: 'Answer', t: 'Your actual answer, brief.' }],
    weak: 'No no, that is not what happened, well actually, it is complicated…',
    strong: 'Fair concern, the delay is frustrating. What matters now is the recovery date. We will land on the 28th.',
    phrases: ['I understand why you ask…', 'What matters here is…', 'Let me be direct…', 'Here is where we are.'],
    drill: 'Face 3 pointed questions at rising hostility. We score calm pacing and the bridge.' },
  { id: 'pause', name: 'Pause & reframe', short: 'Stall gracefully, clarify first', use: 'Buying time, clarifying before answering', time: '3 min', mastery: 52, tone: 'mint',
    steps: [{ k: 'Pause', t: 'Two silent seconds. It reads as confidence.' }, { k: 'Reframe', t: 'Repeat the question in your words.' }, { k: 'Answer', t: 'Then respond, or ask one clarifying question.' }],
    weak: 'Um… so… uh, that is a… good question, um…',
    strong: '(2s pause) So you are asking whether we can compress testing without raising risk. Let me answer that directly.',
    phrases: ['Let me make sure I have this right…', 'Great question, one moment.', 'Are you asking about A or B?'],
    drill: 'Answer 4 surprise questions. We reward silent beats and penalise filler-padding.' },
  { id: 'soft', name: 'Soft pushback', short: 'Disagree with seniors, no friction', use: 'Disagreeing with seniors, resetting deadlines', time: '4 min', mastery: 33, tone: 'sun',
    steps: [{ k: 'Align', t: 'Agree with the goal.' }, { k: 'Flag', t: 'Name the constraint as a fact.' }, { k: 'Offer', t: 'Give two options, with trade-offs.' }],
    weak: 'No, we cannot do that. It is not possible by the 15th.',
    strong: 'I want the 15th too. At the current scope the risk is high. Option A: cut reporting, hit the 15th. Option B: keep scope, land the 22nd.',
    phrases: ['I want to get this right…', 'What I am seeing is…', 'Could we consider…', 'Two options:'],
    drill: 'Push back on an unrealistic deadline from a VP. We score tone, options offered and no hedging.' },
]

export const techniques = [
  { name: 'Strategic pausing', blurb: 'Stop for 1–2 seconds before key numbers.', tone: 'coral' as const },
  { name: 'Silence over fillers', blurb: 'Replace “um” with a quiet beat.', tone: 'iris' as const },
  { name: 'Pace control', blurb: 'Hold 130–150 WPM; slow down on dates.', tone: 'mint' as const },
  { name: 'Downward intonation', blurb: 'End statements low so they land as facts.', tone: 'sun' as const },
  { name: 'Signposting', blurb: '“Three points. First…”', tone: 'coral' as const },
  { name: 'Recovery phrases', blurb: '“Let me restate that more simply.”', tone: 'iris' as const },
]

export const accents = [
  { id: 'in', name: 'Indian', region: 'Hyderabad', code: 'IN', acc: 88, delta: 2 },
  { id: 'uk', name: 'British (RP)', region: 'London', code: 'UK', acc: 84, delta: 3 },
  { id: 'ukn', name: 'British (Northern)', region: 'Manchester', code: 'UK', acc: 72, delta: 5 },
  { id: 'us', name: 'American', region: 'Midwest', code: 'US', acc: 90, delta: 1 },
  { id: 'au', name: 'Australian', region: 'Sydney', code: 'AU', acc: 77, delta: 4 },
  { id: 'sc', name: 'Scottish', region: 'Glasgow', code: 'SCO', acc: 61, delta: 8 },
  { id: 'ie', name: 'Irish', region: 'Dublin', code: 'IE', acc: 70, delta: 2 },
  { id: 'de', name: 'German', region: 'Berlin', code: 'DE', acc: 82, delta: 1 },
  { id: 'fr', name: 'French', region: 'Paris', code: 'FR', acc: 79, delta: 2 },
  { id: 'sg', name: 'Singaporean', region: 'Singapore', code: 'SG', acc: 64, delta: 6 },
  { id: 'me', name: 'Middle-Eastern', region: 'Dubai', code: 'AE', acc: 74, delta: 3 },
]

export interface Metric { id: string; label: string; unit: string; data: number[]; better: 'up' | 'down'; target: string; tone: string; note: string }
export const weeks = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8']
export const metrics: Metric[] = [
  { id: 'pace', label: 'Pace', unit: 'WPM', data: [168, 164, 161, 158, 152, 149, 145, 141], better: 'down', target: '130–150', tone: '#F4623A', note: 'Inside the target band for 2 weeks.' },
  { id: 'fillers', label: 'Fillers', unit: '/min', data: [9.1, 8.4, 7.9, 7.0, 6.4, 5.8, 5.3, 4.9], better: 'down', target: '< 4', tone: '#5B4BF0', note: 'Down 46% since week 1.' },
  { id: 'pauses', label: 'Pauses', unit: '/100', data: [38, 41, 46, 49, 55, 58, 63, 67], better: 'up', target: '> 70', tone: '#1FA67A', note: 'More deliberate pauses before numbers.' },
  { id: 'structure', label: 'Structure', unit: '/100', data: [48, 50, 49, 53, 55, 54, 57, 58], better: 'up', target: '> 75', tone: '#FFB938', note: 'Flat. Answer-first is the lever.' },
  { id: 'concise', label: 'Conciseness', unit: '/100', data: [52, 55, 57, 60, 61, 64, 66, 69], better: 'up', target: '> 75', tone: '#F4623A', note: 'Words-to-point down from 41 to 24.' },
  { id: 'clarity', label: 'Clarity', unit: '/100', data: [66, 68, 70, 71, 73, 75, 77, 79], better: 'up', target: '> 80', tone: '#5B4BF0', note: 'Intelligibility, not an accent score.' },
]

export interface Scenario {
  id: string; title: string; situation: string; blurb: string; framework: string
  who: string; role: string; city: string; country: string; accent: string; tone: string; stakes: 'Low' | 'Medium' | 'High'; level: 1 | 2 | 3; mins: number; from: string
  script: { ai0: string; user0: string; aiInt: string; user1: string; ai2: string; user2: string; hint: string }
}
export const scenarios: Scenario[] = [
  { id: 's1', title: 'Give a 60-second status update', situation: 'Status update', blurb: 'Your migration is amber. Land the update in a minute.', framework: 'ppf',
    who: 'Eleanor Whitcombe', role: 'Programme Director', city: 'London', country: 'UK', accent: 'British (RP)', tone: 'Direct, time-poor', stakes: 'High', level: 2, mins: 5, from: 'Thursday steering committee',
    script: { ai0: 'Morning, Asha. Sixty seconds on where the migration stands. Go.', user0: 'Thanks Eleanor. Short version: amber but recoverable. We finished data mapping two weeks ago, testing is at seventy percent and the—',
      aiInt: 'Sorry to cut in. When exactly does the cutover land?', user1: '(pause) Cutover is the 28th of November, with a rollback window on the 29th.',
      ai2: 'Good. And what do you need from me this week?', user2: 'One decision: approve the extra test environment by Thursday so we hold the date.', hint: 'Pause-and-reframe: stop for two seconds, then answer the date first.' } },
  { id: 's2', title: 'Push back on an unrealistic deadline', situation: 'Pushback', blurb: 'A VP wants it live by the 15th. You need a calm no that sounds like a yes.', framework: 'soft',
    who: 'Marcus Hale', role: 'VP, Operations', city: 'Chicago', country: 'US', accent: 'American (Midwest)', tone: 'Impatient', stakes: 'High', level: 3, mins: 5, from: 'Client status call',
    script: { ai0: 'We told the board the 15th. Can you commit to the 15th, yes or no?', user0: 'I understand the board expectation, and I want us to land it well. The challenge is that the current scope would—',
      aiInt: 'I do not want challenges. I want a date.', user1: 'Fair. Two options: cut reporting and hit the 15th, or keep scope and land on the 22nd.',
      ai2: 'What is the risk on the 15th option?', user2: 'Medium. We lose one regression cycle, so I would want a rollback plan signed off.', hint: 'Soft pushback: align on the goal, then offer two options.' } },
  { id: 's3', title: 'Escalate a blocker', situation: 'Escalation', blurb: 'Your vendor missed an SLA twice. Ask for a decision, not sympathy.', framework: 'pia',
    who: 'Dana Brooks', role: 'Managing Director', city: 'New York', country: 'US', accent: 'American (East Coast)', tone: 'Skeptical', stakes: 'High', level: 2, mins: 5, from: 'Weekly steering committee',
    script: { ai0: 'You asked for ten minutes. What is going on?', user0: 'The vendor has missed two service levels this month and it puts launch at risk, which, um, impacts…',
      aiInt: 'Skip to the point. What do you need?', user1: 'I need you to call their director by Wednesday. Without it launch slips by a week, roughly forty thousand.',
      ai2: 'Why is this on my desk and not yours?', user2: 'I have escalated twice at my level. They respond to seniority, and the clock is tight.', hint: 'Problem · Impact · Ask: put the ask in the first 30 seconds.' } },
  { id: 's4', title: 'Explain a problem to a non-technical person', situation: 'Explain', blurb: 'The data load failed. Explain it to a client without the jargon.', framework: 'bluf',
    who: 'Priya Raman', role: 'Chief of Staff', city: 'Singapore', country: 'SG', accent: 'Singaporean', tone: 'Curious, impatient with jargon', stakes: 'Medium', level: 2, mins: 4, from: 'Client status call',
    script: { ai0: 'Can you explain, in plain words, why last night’s load failed?', user0: 'So basically the ETL pipeline had a schema mismatch in the staging layer which, um, caused the—',
      aiInt: 'Plain words please. I am not technical.', user1: 'Simply: two systems stored dates in different formats, so the transfer stopped to protect your data.',
      ai2: 'Is any data lost?', user2: 'No. Nothing was lost, and we will rerun it tonight with the fix.', hint: 'Answer first, then one analogy. Drop the acronyms.' } },
  { id: 's5', title: 'Disagree with a senior, kindly', situation: 'Disagree', blurb: 'Your Director proposes an approach you think is risky.', framework: 'soft',
    who: 'Jonas Keller', role: 'Engineering Lead', city: 'Berlin', country: 'DE', accent: 'German', tone: 'Blunt, logical', stakes: 'Medium', level: 1, mins: 4, from: 'Delivery sync',
    script: { ai0: 'I propose we skip regression testing to save the week. Agreed?', user0: 'I see the benefit of saving time, and I would like to protect the date too. My concern is that the—',
      aiInt: 'Please be specific. What is the concern?', user1: 'Last release, skipping regression caused two production defects. That cost us three days.',
      ai2: 'So what do you propose instead?', user2: 'A targeted regression on the payments flow only. One day instead of three.', hint: 'Align first. Give one fact, then your alternative.' } },
  { id: 's6', title: 'Say “I don’t know yet” gracefully', situation: 'I don’t know yet', blurb: 'You are asked for a number you do not have. Stay credible.', framework: 'pause',
    who: 'Ian McAllister', role: 'Finance Director', city: 'Glasgow', country: 'SCO', accent: 'Scottish', tone: 'Dry, probing', stakes: 'Medium', level: 3, mins: 4, from: 'Weekly steering committee',
    script: { ai0: 'What will the total programme cost land at, give or take?', user0: 'Um, that is a good question, I would need to, um, I think maybe around—',
      aiInt: 'A range will do, Asha.', user1: '(pause) I do not have a reliable figure yet. I will commit to a range by Friday noon.',
      ai2: 'What would move it up?', user2: 'Two things: extending testing and the licence tier. I will quantify both.', hint: 'Say what you know, what you do not, and when you will know.' } },
  { id: 's7', title: 'Introduce yourself on a first call', situation: 'Introduction', blurb: 'New stakeholder, new continent. Be memorable in 30 seconds.', framework: 'ppf',
    who: 'Tariq Al-Mansoori', role: 'Head of Strategy', city: 'Dubai', country: 'AE', accent: 'Middle-Eastern English', tone: 'Warm, relationship-first', stakes: 'Low', level: 1, mins: 3, from: 'New stakeholder',
    script: { ai0: 'Welcome. Tell me a little about yourself and how you will support us.', user0: 'Thank you Tariq. I am Asha, I am a consultant and I have been working on—',
      aiInt: 'Excellent. And what will you focus on first?', user1: 'I lead delivery for the migration. Past: ten years in transformation. Present: this programme. Next: your first milestone.',
      ai2: 'How do you prefer to work with us?', user2: 'A short weekly check-in, and I will flag risks early and plainly.', hint: 'Past · Present · Future in under 30 seconds.' } },
  { id: 's8', title: 'Handle “Can you repeat that? I didn’t follow.”', situation: 'Repair', blurb: 'Re-explain simply, without sounding defensive.', framework: 'pause',
    who: 'Claire Dubois', role: 'Programme Sponsor', city: 'Paris', country: 'FR', accent: 'French', tone: 'Polite, precise', stakes: 'Medium', level: 2, mins: 3, from: 'Steering committee',
    script: { ai0: 'Sorry, can you repeat that? I did not follow the last part.', user0: 'Of course, sorry, it was just that the, um, interdependency between the—',
      aiInt: 'Perhaps more slowly?', user1: '(pause) Of course. In one sentence: testing cannot finish until the environment is approved.',
      ai2: 'Thank you. And who approves it?', user2: 'You do, Claire. That is the decision I need by Thursday.', hint: 'Restate in one simple sentence. Slow down on the key noun.' } },
]

export const calendar = [0,1,1,0,1,1,1, 1,1,0,1,1,1,0, 1,1,1,1,0,1,1, 0,1,1,1,1,1,1, 1,1,1,1,1,1,0]
