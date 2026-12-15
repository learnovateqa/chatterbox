import type { Cefr, EnglishAccent, LangCode, NativeCode, Preferences, Scenario, VibeId } from './types';

export const LANGUAGES: { code: LangCode; name: string; native: string; bcp47: string }[] = [
  { code: 'en', name: 'English', native: 'English', bcp47: 'en-US' },
  { code: 'es', name: 'Spanish', native: 'Español', bcp47: 'es-ES' },
  { code: 'fr', name: 'French', native: 'Français', bcp47: 'fr-FR' },
  { code: 'de', name: 'German', native: 'Deutsch', bcp47: 'de-DE' },
  { code: 'it', name: 'Italian', native: 'Italiano', bcp47: 'it-IT' },
  { code: 'pt', name: 'Portuguese', native: 'Português', bcp47: 'pt-BR' },
  { code: 'ja', name: 'Japanese', native: '日本語', bcp47: 'ja-JP' },
];

/** Languages for translations, hints and explanations — the learner's own language. */
export const NATIVE_LANGUAGES: { code: NativeCode; name: string; native: string }[] = [
  { code: 'ar', name: 'Arabic', native: 'العربية' },
  { code: 'bn', name: 'Bengali', native: 'বাংলা' },
  { code: 'zh', name: 'Chinese', native: '中文' },
  { code: 'nl', name: 'Dutch', native: 'Nederlands' },
  { code: 'en', name: 'English', native: 'English' },
  { code: 'tl', name: 'Filipino', native: 'Filipino' },
  { code: 'fr', name: 'French', native: 'Français' },
  { code: 'de', name: 'German', native: 'Deutsch' },
  { code: 'el', name: 'Greek', native: 'Ελληνικά' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी' },
  { code: 'id', name: 'Indonesian', native: 'Bahasa Indonesia' },
  { code: 'it', name: 'Italian', native: 'Italiano' },
  { code: 'ja', name: 'Japanese', native: '日本語' },
  { code: 'ko', name: 'Korean', native: '한국어' },
  { code: 'ms', name: 'Malay', native: 'Bahasa Melayu' },
  { code: 'fa', name: 'Persian', native: 'فارسی' },
  { code: 'pl', name: 'Polish', native: 'Polski' },
  { code: 'pt', name: 'Portuguese', native: 'Português' },
  { code: 'ro', name: 'Romanian', native: 'Română' },
  { code: 'ru', name: 'Russian', native: 'Русский' },
  { code: 'es', name: 'Spanish', native: 'Español' },
  { code: 'sw', name: 'Swahili', native: 'Kiswahili' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்' },
  { code: 'th', name: 'Thai', native: 'ไทย' },
  { code: 'tr', name: 'Turkish', native: 'Türkçe' },
  { code: 'uk', name: 'Ukrainian', native: 'Українська' },
  { code: 'ur', name: 'Urdu', native: 'اردو' },
  { code: 'vi', name: 'Vietnamese', native: 'Tiếng Việt' },
];

export const ACCENTS: { id: EnglishAccent; flag: string; name: string }[] = [
  { id: 'en-US', flag: '🇺🇸', name: 'American' },
  { id: 'en-GB', flag: '🇬🇧', name: 'British' },
  { id: 'en-CA', flag: '🇨🇦', name: 'Canadian' },
  { id: 'en-AU', flag: '🇦🇺', name: 'Australian' },
];

export const langName = (c: string) =>
  LANGUAGES.find((l) => l.code === c)?.name ?? NATIVE_LANGUAGES.find((l) => l.code === c)?.name ?? c;
export const bcp47 = (c: string) => LANGUAGES.find((l) => l.code === c)?.bcp47 ?? 'en-US';
/** BCP-47 tag used for speech recognition and voices (honours the English accent choice). */
export const speechLang = (p: Pick<Preferences, 'targetLang' | 'accent'>) => (p.targetLang === 'en' ? p.accent : bcp47(p.targetLang));

/** Best guess at the learner's own language from the browser, avoiding the practice language. */
export function guessNativeLang(target: LangCode): NativeCode {
  const langs = typeof navigator !== 'undefined' ? navigator.languages ?? [navigator.language] : [];
  for (const l of langs) {
    const code = l.toLowerCase().split('-')[0] === 'fil' ? 'tl' : l.toLowerCase().split('-')[0];
    if (code !== target && NATIVE_LANGUAGES.some((n) => n.code === code)) return code;
  }
  return target === 'es' ? 'en' : 'es';
}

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
    id: 'intro',
    emoji: '👋',
    title: 'Introduce Yourself',
    category: 'practical',
    blurb: 'Name, home, job, hobbies. Perfect first chat.',
    setup: 'You are a friendly new neighbour meeting the user for the first time in the hallway. Ask simple, warm questions about who they are: name, where they are from, work or studies, hobbies.',
  },
  {
    id: 'coffee',
    emoji: '☕',
    title: 'Ordering at a Café',
    category: 'practical',
    blurb: 'Order, customise, pay, small talk.',
    setup: 'You are a cheerful barista at a busy café. Take the user’s order, ask about size, milk and whether it is to stay or to go, then make small talk while they pay.',
  },
  {
    id: 'airport',
    emoji: '✈️',
    title: 'At the Airport',
    category: 'practical',
    blurb: 'Check-in, passport control, lost luggage.',
    setup: 'You are an airline check-in agent and then a passport control officer. Ask for documents, the purpose of the trip, how long they are staying, and about their luggage.',
  },
  {
    id: 'hotel',
    emoji: '🏨',
    title: 'Hotel Check-In',
    category: 'practical',
    blurb: 'Your room, Wi-Fi, breakfast… and a problem.',
    setup: 'You are a hotel receptionist. Check the user in, explain breakfast and Wi-Fi, and later handle a small problem with their room.',
  },
  {
    id: 'restaurant',
    emoji: '🍽️',
    title: 'Restaurant Dinner',
    category: 'practical',
    blurb: 'Book, order, complain politely, split the bill.',
    setup: 'You are a waiter at a nice restaurant. Seat the user, recommend dishes, take their order, and ask how everything is.',
  },
  {
    id: 'shopping',
    emoji: '🛍️',
    title: 'Returning Something at a Shop',
    category: 'practical',
    blurb: 'Explain the problem, ask for a refund.',
    setup: 'You are a shop assistant. The user wants to return or exchange an item. Ask what is wrong with it, whether they have the receipt, and offer options.',
  },
  {
    id: 'directions',
    emoji: '🗺️',
    title: 'Asking for Directions',
    category: 'practical',
    blurb: 'Lost in a new city? Ask a local.',
    setup: 'You are a helpful local on the street in a big city. The user is lost and needs directions. Give directions with landmarks and check they understood.',
  },
  {
    id: 'phone',
    emoji: '📞',
    title: 'Booking an Appointment by Phone',
    category: 'practical',
    blurb: 'Phone calls without panic.',
    setup: 'You are a receptionist answering the phone at a dentist’s or hair salon. Help the user book an appointment: what they need, which day and time, and their name and number.',
  },
  {
    id: 'workday',
    emoji: '🧑‍💻',
    title: 'First Day at a New Job',
    category: 'practical',
    blurb: 'Meet the team, ask questions, make a friend.',
    setup: 'You are a friendly colleague welcoming the user on their first day at work. Show them around, explain how things work, and chat about their background.',
  },
  {
    id: 'interview',
    emoji: '💼',
    title: 'Job Interview',
    category: 'business',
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
    category: 'business',
    blurb: 'Small talk that turns into a contact.',
    setup: 'You are a fellow attendee at a busy industry conference, standing near the coffee station. Strike up small talk and see if you can find common ground.',
  },
  {
    id: 'standup',
    emoji: '📊',
    title: 'Team Meeting: Give an Update',
    category: 'business',
    blurb: 'Progress, problems, next steps.',
    setup: 'You are the team manager running the weekly team meeting. Ask the user for a project update: what they finished, what is blocking them, and next steps. Ask follow-up questions like a real manager, and agree on action items.',
  },
  {
    id: 'smalltalk',
    emoji: '🗓️',
    title: 'Small Talk Before a Meeting',
    category: 'business',
    blurb: 'Those 3 minutes before everyone joins.',
    setup: 'You are a colleague from another office waiting with the user for a meeting to start. Make easy professional small talk: the week, travel, weather, weekend, current projects.',
  },
  {
    id: 'client-pitch',
    emoji: '🎤',
    title: 'Presenting to a Client',
    category: 'business',
    blurb: 'Pitch your product. Handle tough questions.',
    setup: 'You are a potential client listening to the user present their product or service. Ask about price, results, timelines and competitors. Be polite but sceptical, and make them convince you.',
  },
  {
    id: 'deal',
    emoji: '🤝',
    title: 'Negotiating a Contract',
    category: 'business',
    blurb: 'Price, terms, compromise — win-win.',
    setup: 'You are a supplier negotiating a contract with the user. Discuss price, delivery dates, payment terms and volume. Push back, make counter-offers, and look for a compromise.',
  },
  {
    id: 'delay',
    emoji: '⏳',
    title: 'Telling a Client About a Delay',
    category: 'business',
    blurb: 'Bad news, delivered professionally.',
    setup: 'You are an important client. The user has to tell you that their project will be late. React with disappointment, ask why, ask what they will do about it, and what you get in return.',
  },
  {
    id: 'complaint',
    emoji: '☎️',
    title: 'Handling an Unhappy Customer',
    category: 'business',
    blurb: 'Stay calm, apologise, fix it.',
    setup: 'You are an annoyed customer calling the user’s company because an order arrived late and damaged. Complain clearly, expect an apology and a solution, and calm down if they handle it well.',
  },
  {
    id: 'raise',
    emoji: '💰',
    title: 'Asking Your Boss for a Raise',
    category: 'business',
    blurb: 'Make your case with confidence.',
    setup: 'You are the user’s manager in a one-to-one meeting. The user wants a pay rise or promotion. Ask for evidence of their achievements, raise budget concerns, and negotiate.',
  },
  {
    id: 'boss-idea',
    emoji: '💡',
    title: 'Pitching an Idea to Your Boss',
    category: 'business',
    blurb: 'Sell a new idea in 2 minutes.',
    setup: 'You are a busy senior manager. The user has an idea to improve something at work. Ask what problem it solves, what it costs, the risks, and who needs to be involved.',
  },
  {
    id: 'video-call',
    emoji: '💻',
    title: 'A Video Call Gone Wrong',
    category: 'business',
    blurb: '"You’re on mute." Survive it gracefully.',
    setup: 'You are a colleague on a video call with the user. There are technical problems: frozen video, echo, someone on mute, a dog barking. Keep trying to discuss the agenda while dealing with the chaos.',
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

export const BUSINESS_BOLD_MOVES: string[] = [
  'Summarise what has been agreed so far.',
  'Politely interrupt: “Sorry to jump in, but…”',
  'Ask a clarifying question.',
  'Disagree diplomatically: “I see your point, however…”',
  'Suggest a next step or action item.',
  'Soften a request: “Would it be possible to…?”',
  'Give a specific number or deadline.',
  'Buy time: “Let me get back to you on that.”',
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
