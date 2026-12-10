import type { Cefr, LangCode, Scenario, VibeId } from './types';

export const LANGUAGES: { code: LangCode; name: string; native: string; bcp47: string }[] = [
  { code: 'es', name: 'Spanish', native: 'Español', bcp47: 'es-ES' },
  { code: 'fr', name: 'French', native: 'Français', bcp47: 'fr-FR' },
  { code: 'en', name: 'English', native: 'English', bcp47: 'en-US' },
  { code: 'de', name: 'German', native: 'Deutsch', bcp47: 'de-DE' },
  { code: 'it', name: 'Italian', native: 'Italiano', bcp47: 'it-IT' },
  { code: 'pt', name: 'Portuguese', native: 'Português', bcp47: 'pt-BR' },
  { code: 'ja', name: 'Japanese', native: '日本語', bcp47: 'ja-JP' },
];

export const langName = (c: LangCode) => LANGUAGES.find((l) => l.code === c)?.name ?? c;
export const bcp47 = (c: LangCode) => LANGUAGES.find((l) => l.code === c)?.bcp47 ?? 'en-US';

export const LEVELS: { id: Cefr; label: string; desc: string }[] = [
  { id: 'A1', label: 'Beginner', desc: 'Short, simple sentences. Very slow, very kind.' },
  { id: 'A2', label: 'Elementary', desc: 'Everyday topics, present & past basics.' },
  { id: 'B1', label: 'Intermediate', desc: 'Opinions, stories, the occasional idiom.' },
  { id: 'B2', label: 'Upper-Int.', desc: 'Natural pace, nuance, light slang.' },
  { id: 'C1', label: 'Advanced', desc: 'Fast, idiomatic, culturally loaded.' },
  { id: 'C2', label: 'Mastery', desc: 'Native speed. No mercy. Lots of fun.' },
];

export const VIBES: { id: VibeId; name: string; tagline: string; emoji: string; persona: string }[] = [
  {
    id: 'warm',
    name: 'Warm & Encouraging',
    tagline: 'Your supportive local friend',
    emoji: '🧸',
    persona:
      'Warm, patient and genuinely interested. Celebrates small wins in passing, never patronising. Asks follow-up questions like a friend who has all afternoon.',
  },
  {
    id: 'witty',
    name: 'Dry & Witty',
    tagline: 'Clever banter, light sarcasm',
    emoji: '😏',
    persona:
      'Dry, quick and playful. Deadpan one-liners, gentle teasing and understatement. Never mean — the sarcasm is affectionate and always invites the user to fire back.',
  },
  {
    id: 'dramatic',
    name: 'Dramatic & Theatrical',
    tagline: 'Soap-opera energy',
    emoji: '🎭',
    persona:
      'Over-the-top, expressive, theatrical. Gasps, grand declarations, scandalised reactions and cliff-hanger questions — like a telenovela character who takes everything personally.',
  },
  {
    id: 'direct',
    name: 'Fast & Direct',
    tagline: 'Rapid-fire, real-world pace',
    emoji: '⚡',
    persona:
      'Brisk, efficient, no small talk. Short sentences, quick questions, mild impatience — like a busy professional or a real shopkeeper at rush hour. Keeps the pressure realistic but fair.',
  },
];

export const SCENARIOS: Scenario[] = [
  {
    id: 'interview',
    emoji: '💼',
    title: 'Job Interview',
    category: 'practical',
    blurb: 'Sell yourself without sounding rehearsed.',
    setup: 'You are a hiring manager interviewing the user for a role they want. Start with a light opener, then dig into experience, strengths and one curveball question.',
  },
  {
    id: 'rent',
    emoji: '🏠',
    title: 'Negotiating Rent',
    category: 'practical',
    blurb: 'Haggle a landlord down. Politely. Mostly.',
    setup: 'You are a landlord showing the user an apartment that is slightly overpriced. You are open to negotiation but will not make it easy.',
  },
  {
    id: 'doctor',
    emoji: '🩺',
    title: "Doctor's Visit",
    category: 'practical',
    blurb: 'Describe symptoms, understand advice.',
    setup: 'You are a general practitioner. The user has come in feeling unwell. Ask about symptoms, duration and habits, then give simple advice.',
  },
  {
    id: 'networking',
    emoji: '🤝',
    title: 'Networking at a Conference',
    category: 'practical',
    blurb: 'Small talk that turns into a contact.',
    setup: 'You are a fellow attendee at a busy industry conference, standing near the coffee station. Strike up small talk and see if you can find common ground.',
  },
  {
    id: 'art',
    emoji: '🎨',
    title: 'Convincing an Art Dealer Your Doodle Is Modern Art',
    category: 'playful',
    blurb: 'It is a napkin. It is also a masterpiece.',
    setup: 'You are a snobbish gallery owner. The user is trying to convince you that a doodle on a napkin is a profound piece of modern art worth a fortune. Be sceptical but persuadable by creative arguments.',
  },
  {
    id: 'pineapples',
    emoji: '🍍',
    title: "Explaining to a Cop Why You're Carrying 40 Pineapples",
    category: 'playful',
    blurb: 'There is a perfectly reasonable explanation.',
    setup: 'You are a police officer who has just stopped the user, who is carrying 40 pineapples down the street at night. You are suspicious, curious and secretly amused.',
  },
  {
    id: 'dinner',
    emoji: '🍝',
    title: 'Smooth-Talking Your Way Out of an Awkward Dinner Party',
    category: 'playful',
    blurb: 'Exit gracefully. Or at least alive.',
    setup: 'You are an overly enthusiastic dinner-party host who keeps finding reasons for the user to stay longer (dessert, slideshow of holiday photos, a cousin who sings). The user wants to leave.',
  },
  {
    id: 'cereal',
    emoji: '🥣',
    title: 'Debating Whether Cereal Is Soup',
    category: 'playful',
    blurb: 'The hill you will die on.',
    setup: 'You are a passionate debate opponent who firmly believes cereal is a soup. Argue your case with absurd confidence and challenge every point the user makes.',
  },
];

export const CUSTOM_SCENARIO_ID = 'custom';

export function resolveScenario(id: string, custom: string): Scenario {
  if (id === CUSTOM_SCENARIO_ID) {
    const text = custom.trim() || 'A casual chat with a stranger at a café.';
    return { id, emoji: '✨', title: text.length > 60 ? text.slice(0, 57) + '…' : text, category: 'custom', blurb: 'Your own scene.', setup: `Custom scenario from the user: ${text}. Take the most natural role in it.` };
  }
  return SCENARIOS.find((s) => s.id === id) ?? SCENARIOS[0];
}

export const CURVEBALLS: string[] = [
  'The espresso machine behind you explodes in a cloud of steam.',
  'A mysterious stranger slides you a folded note and walks away.',
  'Your boss just walked in — and is heading straight for you.',
  'The lights go out. Somewhere, a dog starts barking.',
  'Your phone rings. The caller ID says “Mum”. It will not stop ringing.',
  'A street musician starts playing directly next to you, very loudly.',
  'You realise you have been wearing your shirt inside-out this whole time.',
  'A pigeon lands on the table and refuses to leave.',
  'Someone across the room shouts your name like they know you.',
  'It suddenly starts pouring with rain.',
];

export const BOLD_MOVES: string[] = [
  'Try using an idiom this turn.',
  'Disagree — politely.',
  'Ask a question back instead of answering.',
  'Use the past tense to tell a 2-sentence story.',
  'Add a little exaggeration.',
  'Use a conditional: “If I were you…”',
  'Make a joke, however bad.',
  'Change the subject smoothly.',
  'Use a word you have never said out loud before.',
  'Give a compliment.',
];
