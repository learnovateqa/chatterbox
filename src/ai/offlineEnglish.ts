/**
 * Offline English engine content. Used when no OpenAI key is set, so it is
 * what most free users hear. Kept deliberately broad: scene-specific lines,
 * easier questions for beginners, small-talk intents, and rules for the
 * mistakes English learners make most often.
 */
import type { Bank } from './offlineBank';

type Line = [string, string];
const L = (...lines: string[]): Line[] => lines.map((l) => [l, '']);

export const EN_SCENES: Record<string, { openers: Line[]; followUps: Line[] }> = {
  intro: {
    openers: L("Oh, hi! I'm Sam, I just moved in next door. What's your name?", 'Hello there! You must be my new neighbour. Where are you from?'),
    followUps: L(
      'Nice! And where are you from originally?',
      'What do you do — do you work or study?',
      'What do you like to do at the weekend?',
      'How long have you lived in this city?',
      'Do you have any brothers or sisters?',
      "What's your favourite food?",
      'Why are you learning English?',
    ),
  },
  coffee: {
    openers: L("Hi there! What can I get for you today?", "Morning! What are you having?"),
    followUps: L(
      'Sure. What size would you like — small, medium or large?',
      'Any milk? We have regular, oat and almond.',
      'Is that for here or to go?',
      'Would you like anything to eat with that?',
      'Can I get a name for the order?',
      'Are you paying by card or cash?',
      "So, busy day ahead?",
    ),
  },
  airport: {
    openers: L('Good morning. Can I see your passport and ticket, please?', 'Next, please! Where are you flying to today?'),
    followUps: L(
      'How many bags are you checking in?',
      'Did you pack your bags yourself?',
      'Would you like a window seat or an aisle seat?',
      'What is the purpose of your visit?',
      'How long are you planning to stay?',
      'Where will you be staying?',
      'Is this your first time visiting?',
    ),
  },
  hotel: {
    openers: L('Welcome! Do you have a reservation with us?', 'Good evening, checking in? What name is the booking under?'),
    followUps: L(
      'How many nights are you staying with us?',
      'Breakfast is from seven to ten. Would you like to add it?',
      'Would you like a room with a view, or a quiet room?',
      'Can I help you with your luggage?',
      'Is everything OK with your room?',
      'Do you need a taxi or a restaurant recommendation?',
    ),
  },
  restaurant: {
    openers: L('Good evening! Table for how many?', "Hi, welcome! Have you been here before?"),
    followUps: L(
      'Can I get you something to drink first?',
      'Are you ready to order, or do you need a few more minutes?',
      'How would you like your steak cooked?',
      'Any allergies I should know about?',
      'How is everything tasting?',
      'Would you like to see the dessert menu?',
      'Shall I bring the bill? Are you paying together or separately?',
    ),
  },
  shopping: {
    openers: L('Hi, how can I help you today?', 'Hello! Is everything OK with your purchase?'),
    followUps: L(
      "Oh no. What's wrong with it?",
      'When did you buy it?',
      'Do you have the receipt?',
      'Would you like a refund or an exchange?',
      'Have you used it at all?',
      'Would you like to try a different size or colour?',
    ),
  },
  directions: {
    openers: L('You look a bit lost! Can I help you?', 'Hi! Are you looking for something?'),
    followUps: L(
      'Are you walking, or taking the bus?',
      "OK — go straight, then turn left at the bank. Does that make sense?",
      "It's about ten minutes on foot. Is that OK?",
      'What are you going to do there?',
      'Is this your first time in the city?',
      'Do you have a map on your phone?',
    ),
  },
  phone: {
    openers: L('Good morning, Bright Smile Dental, how can I help you?', 'Hello, Studio Hair, this is Jo speaking. How can I help?'),
    followUps: L(
      'What would you like to book?',
      'Which day works best for you?',
      'Is the morning or the afternoon better?',
      'We have Tuesday at three or Thursday at ten. Which do you prefer?',
      'Can I take your name, please? How do you spell that?',
      'And a phone number, please?',
      'Have you visited us before?',
    ),
  },
  workday: {
    openers: L("Hey, you must be new! Welcome to the team. I'm Alex.", 'Hi! First day? Let me show you around.'),
    followUps: L(
      'So what will you be working on?',
      'Where did you work before?',
      'How was your commute this morning?',
      "The kitchen is over there. Do you drink coffee or tea?",
      'Do you have any questions so far?',
      'Want to get lunch together later?',
    ),
  },
  interview: {
    openers: L("Thanks for coming in! Let's start easy: tell me a little about yourself.", 'Hello, please have a seat. How are you today?'),
    followUps: L(
      'Why do you want this job?',
      'What are your biggest strengths?',
      'Tell me about a problem you solved at work.',
      'What is one weakness you are working on?',
      'Where do you see yourself in five years?',
      'Do you have any questions for me?',
    ),
  },
  rent: {
    openers: L("So, this is the apartment! What do you think?", 'Welcome! Rent is two thousand a month. Interested?'),
    followUps: L(
      'How long do you want to rent it for?',
      'Do you have any pets?',
      'What do you do for work?',
      'Why do you think it should be cheaper?',
      'When could you move in?',
      'OK, what is your best offer?',
    ),
  },
  doctor: {
    openers: L('Come in, have a seat. What seems to be the problem today?', "Hello! So, how are you feeling?"),
    followUps: L(
      'How long have you felt like this?',
      'Does it hurt? Where exactly?',
      'Do you have a fever?',
      'Are you taking any medicine?',
      'Are you sleeping well?',
      'Have you had this problem before?',
    ),
  },
  networking: {
    openers: L('Hi! Great coffee here, right? Are you enjoying the conference?', "Hello! I don't think we've met. What brings you here?"),
    followUps: L(
      'What do you do?',
      'Which talk did you like best so far?',
      'How long have you worked in this field?',
      'Is this your first time at this conference?',
      'Shall we connect on LinkedIn?',
    ),
  },
  art: {
    openers: L("So. You say this napkin is… art. Convince me.", 'Ah, the artist! Tell me about this… piece.'),
    followUps: L(
      'What does it mean?',
      'Why should anyone pay for this?',
      'How long did it take you?',
      'What is it called?',
      'How much do you want for it?',
    ),
  },
  pineapples: {
    openers: L('Evening. So… why are you carrying forty pineapples?', 'Stop right there. Are those… pineapples?'),
    followUps: L(
      'Where did you get them?',
      'Where are you taking them?',
      'Why forty? Why not thirty-nine?',
      'Do you have a receipt for these?',
      'Can I have one?',
    ),
  },
  dinner: {
    openers: L("You're not leaving already, are you? There's dessert!", 'Wait, wait! Before you go, you HAVE to see my holiday photos!'),
    followUps: L(
      'But why do you need to go so early?',
      'Just one more drink?',
      'What is so important tomorrow?',
      'My cousin is about to sing. Are you sure?',
      'OK, when will you come back?',
    ),
  },
  cereal: {
    openers: L('Let me be clear: cereal is soup. Change my mind.', 'Soup is food in liquid. Cereal is food in liquid. Checkmate. Agree?'),
    followUps: L(
      'So what is soup, then?',
      'Is milk not a broth?',
      'Do you eat cereal with a spoon? Exactly.',
      'Is ice cream a cold soup too?',
      'What would convince you?',
    ),
  },
};

export const EN_EASY: Line[] = L(
  'Do you like it? Why?',
  'Is that good or bad?',
  'Tell me more, please.',
  'And you?',
  'What do you think?',
  'Really? Why?',
);

export const EN_INTENTS: { re: RegExp; lines: Line[] }[] = [
  { re: /^(hi|hello|hey|hiya|good (morning|afternoon|evening))\b/i, lines: L('Hi! Nice to see you.', 'Hello! Lovely to meet you.') },
  { re: /\b(thank you|thanks|cheers)\b/i, lines: L("You're welcome!", 'No problem at all!', 'My pleasure!') },
  { re: /\b(bye|goodbye|see you|gotta go|have to go)\b/i, lines: L('Oh, leaving already? Just one more thing!', 'Wait, before you go!') },
  { re: /\b(sorry|excuse me)\b/i, lines: L("Don't worry about it!", 'No problem!') },
  { re: /\b(i don'?t understand|what do you mean|repeat|pardon|sorry\?)\b/i, lines: L("No problem, let me say it more simply.", 'Sure! In other words:') },
  {
    re: /\?\s*$|^(what|where|when|why|how|who|which|do you|are you|can you|could you|is it|have you)\b/i,
    lines: L("Ooh, good question! Hmm, I'd say it depends.", "Honestly? I'm not sure!", "Ha, I was going to ask you the same thing!", 'Good question. Let me think… yes, I think so!'),
  },
];

const PAST: Record<string, string> = { go: 'went', eat: 'ate', see: 'saw', have: 'had', buy: 'bought', make: 'made', do: 'did', come: 'came', take: 'took', get: 'got', meet: 'met', watch: 'watched', play: 'played', visit: 'visited', work: 'worked' };
const BASE: Record<string, string> = { went: 'go', saw: 'see', came: 'come', ate: 'eat', took: 'take', bought: 'buy', got: 'get', made: 'make', had: 'have', did: 'do', met: 'meet', said: 'say', told: 'tell', wrote: 'write', gave: 'give' };
const UNCOUNT: Record<string, string> = { informations: 'information', advices: 'advice', furnitures: 'furniture', homeworks: 'homework', luggages: 'luggage', equipments: 'equipment', feedbacks: 'feedback', knowledges: 'knowledge', moneys: 'money' };
const cap = (orig: string, s: string) => (/^[A-Z]/.test(orig) ? s[0].toUpperCase() + s.slice(1) : s);

export const EN_RULES: Bank['rules'] = [
  { re: /\bI(?: am|'m) agree\b/i, upgrade: (m) => cap(m[0], 'I agree'), why: '"Agree" is a verb, so you don\'t need "am": "I agree".' },
  { re: /\b(he|she|it) don't\b/i, upgrade: (m) => `${m[1]} doesn't`, why: 'With he / she / it, use "doesn\'t".' },
  { re: /(?<!\b(?:does|did|do|can|could|will|would|should|must|might|may|doesn't|didn't|don't|won't|can't|cannot|let|make|help|to)\s)\b(he|she|it) (have(?! to\b)|go|want|like|need|live|work)\b/i, upgrade: (m) => `${m[1]} ${m[2] === 'have' ? 'has' : m[2] === 'go' ? 'goes' : m[2] + 's'}`, why: 'With he / she / it in the present, add -s to the verb (have → has).' },
  { re: /\bI have (\d+) years(?: old)?\b/i, upgrade: (m) => `I'm ${m[1]} years old`, why: 'In English, use "be" for age: "I\'m 25 (years old)".' },
  { re: /\bI(?: am|'m) (\d+) years(?! old)\b/i, upgrade: (m) => `I'm ${m[1]} years old`, why: 'Say "years old", or just the number: "I\'m 25".' },
  { re: /\bmake (a|some) (photo|photos|picture|pictures)\b/i, upgrade: (m) => `take ${m[1]} ${m[2]}`, why: 'We "take" photos in English, not "make" them.' },
  { re: /\bpeople is\b/i, upgrade: (m) => cap(m[0], 'people are'), why: '"People" is plural, so use "are".' },
  { re: /\b(informations|advices|furnitures|homeworks|luggages|equipments|feedbacks|knowledges|moneys)\b/i, upgrade: (m) => UNCOUNT[m[1].toLowerCase()], why: 'This noun is uncountable in English: it has no plural -s.' },
  { re: /\ban? (advice|information|homework|luggage)\b/i, upgrade: (m) => `some ${m[1]}`, why: 'Uncountable nouns don\'t take "a/an". Say "some advice" or "a piece of advice".' },
  { re: /\bI(?: am|'m) boring\b/i, upgrade: (m) => cap(m[0], "I'm bored"), why: '"I\'m bored" = I feel bored. "I\'m boring" means other people find you dull!' },
  { re: /\bI(?: am|'m) (interesting|exciting|tiring|confusing) in\b/i, upgrade: (m) => `I'm ${m[1].replace(/ing$/, 'ed')} in`, why: 'Use -ed for how you feel (interested), -ing for what causes it (interesting).' },
  { re: /\bsince (\d+|two|three|four|five|six|seven|eight|nine|ten|many|a few) (years|months|weeks|days|hours)\b/i, upgrade: (m) => `for ${m[1]} ${m[2]}`, why: 'Use "for" + a length of time, and "since" + a starting point (since 2020).' },
  { re: /\b(discuss|discussed|discusses|discussing) about\b/i, upgrade: (m) => m[1], why: '"Discuss" doesn\'t need "about": "discuss the plan".' },
  { re: /\bexplain me\b/i, upgrade: () => 'explain to me', why: 'Say "explain (something) to me".' },
  { re: /\b(say|said) me\b/i, upgrade: (m) => `${m[1] === 'said' ? 'told' : 'tell'} me`, why: 'Use "tell" when you say who: "tell me", "she told me".' },
  { re: /\bborrow me\b/i, upgrade: (m) => cap(m[0], 'lend me'), why: 'You "lend" something to someone; you "borrow" something from someone.' },
  { re: /\bmore (better|easier|bigger|faster|cheaper|worse|happier|smaller|older|younger)\b/i, upgrade: (m) => m[1], why: 'This word is already a comparative — no need for "more".' },
  { re: /\b(didn't|did not|doesn't|does not|don't|do not) (went|saw|came|ate|took|bought|got|made|had|did|met|said|told|wrote|gave)\b/i, upgrade: (m) => `${m[1]} ${BASE[m[2].toLowerCase()]}`, why: 'After did / does / do, use the base verb: "didn\'t go".' },
  { re: /\byesterday,? I (go|eat|see|have|buy|make|do|come|take|get|meet|watch|play|visit|work)\b/i, upgrade: (m) => `${m[0].split(/\s+I\s+/i)[0]} I ${PAST[m[1].toLowerCase()]}`, why: 'For finished past time (yesterday, last week), use the past tense.' },
  { re: /\blast (week|night|year|month|weekend),? I (go|eat|see|have|buy|make|do|come|take|get|meet|watch|play|visit|work)\b/i, upgrade: (m) => cap(m[0], `last ${m[1]} I ${PAST[m[2].toLowerCase()]}`), why: 'For finished past time (yesterday, last week), use the past tense.' },
  { re: /\b(depend|depends|depending) of\b/i, upgrade: (m) => `${m[1]} on`, why: 'In English it is "depend on".' },
  { re: /\bmarried with\b/i, upgrade: () => 'married to', why: 'We say "married to someone".' },
  { re: /\blook(s|ing)? forward to (see|meet|hear|visit|work|talk)\b/i, upgrade: (m) => `look${m[1] ?? ''} forward to ${m[2].replace(/e$/, '')}ing`, why: '"Look forward to" is followed by -ing: "I look forward to meeting you".' },
  { re: /\bhow (it|this|that) is called\b/i, upgrade: (m) => cap(m[0], `what is ${m[1]} called`), why: 'English uses "what" and question order: "What is it called?"' },
  { re: /\bwhat means (\w+)\b/i, upgrade: (m) => cap(m[0], `what does ${m[1]} mean`), why: 'Questions in the present need "does": "What does X mean?"' },
  { re: /\b(go|come|went|came|going|coming) to home\b/i, upgrade: (m) => `${m[1]} home`, why: 'No "to" before "home": "go home".' },
  { re: /\ba (hour|honest|apple|orange|idea|interesting|email|old|umbrella)\b/i, upgrade: (m) => `an ${m[1]}`, why: 'Use "an" before a vowel sound.' },
  { re: /\bI very (like|love|want|enjoy)\b/i, upgrade: (m) => `I really ${m[1]}`, why: '"Very" can\'t go before a verb. Use "really", or "I like it very much".' },
  { re: /\bnice to meet with you\b/i, upgrade: (m) => cap(m[0], 'nice to meet you'), why: 'The fixed phrase is "Nice to meet you".' },
  { re: /\b(can|could|should|must|would) (to) (\w+)/i, upgrade: (m) => `${m[1]} ${m[3]}`, why: 'No "to" after can / should / must / will.' },
  { re: /\bI(?: am|'m) agree with\b/i, upgrade: () => 'I agree with', why: '"Agree" is a verb: "I agree with you".' },
  { re: /(?<!\b(?:does|did|do|can|could|will|would|should|must|might|may|doesn't|didn't|don't|won't|can't|cannot|let|make|help|to)\s)\b(?:he|she) say\b/i, upgrade: (m) => m[0] + 's', why: 'With he / she, add -s: "he says".' },
];
