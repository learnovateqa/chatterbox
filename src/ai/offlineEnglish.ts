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
      'Do you like living here?',
      'What do you miss most about home?',
      'Do you know any good places to eat around here?',
    ),
  },
  coffee: {
    openers: L("Hi there! What can I get for you today?", "Morning! What are you having?"),
    followUps: L(
      'What size would you like — small, medium or large?',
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
    openers: L('Good morning, Studio Hair, how can I help you?', 'Hello, Studio Hair, this is Jo speaking. How can I help?'),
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

Object.assign(EN_SCENES, {
  standup: {
    openers: L("Morning, everyone. Let's start with you — how's your project going?", "OK, let's get started. Can you give us a quick update on your work this week?"),
    followUps: L(
      'What did you finish this week?',
      'Is anything blocking you right now?',
      'When do you think it will be ready?',
      'Do you need help from anyone on the team?',
      'What are your priorities for next week?',
      "So what are the action items from your side?",
      'Any risks we should know about?',
    ),
  },
  smalltalk: {
    openers: L("Hi! Looks like we're early. How's your week going?", "Hello! Are you here for the eleven o'clock meeting too?"),
    followUps: L(
      'Did you have a good weekend?',
      'Are you busy at the moment?',
      'How was your trip here?',
      'Which team are you in?',
      'How long have you been with the company?',
      'Any plans for the holidays?',
    ),
  },
  'client-pitch': {
    openers: L("Thanks for coming in. So — what are you going to show us today?", 'Good morning. We have twenty minutes. Tell me why we should work with you.'),
    followUps: L(
      'How is your product different from your competitors?',
      'How much does it cost?',
      'Can you give me an example of a client who uses it?',
      'How long does it take to set up?',
      'What happens if something goes wrong?',
      "That sounds expensive. Why is it worth it?",
      'What are the next steps if we are interested?',
    ),
  },
  deal: {
    openers: L("Thanks for meeting with us. So, let's talk about the contract.", "Good to see you. I've looked at your proposal. Shall we discuss the price?"),
    followUps: L(
      'What volume are you thinking of ordering?',
      "That price is too low for us. What can you offer?",
      'Can you pay within thirty days?',
      'What delivery date do you need?',
      'If we lower the price, can you sign a two-year contract?',
      'Is that your final offer?',
      "OK, I think we're close. Shall we summarise what we agreed?",
    ),
  },
  delay: {
    openers: L("Hi, thanks for calling. Is everything on track with our project?", 'Hello. You said you had some news about the project?'),
    followUps: L(
      "I see. Why is it late?",
      'When will it be ready now?',
      'This is a problem for us. What are you going to do about it?',
      'Can you guarantee the new date?',
      'Will there be any extra cost for us?',
      'How will you make sure this does not happen again?',
    ),
  },
  complaint: {
    openers: L("Hello? Yes, I'm calling because my order arrived late AND damaged.", "Hi. I'm really not happy. My order was a week late and the box was broken."),
    followUps: L(
      'I ordered it three weeks ago. Why did it take so long?',
      'So what are you going to do about it?',
      'Can I get a refund?',
      'How long will a replacement take?',
      'This is the second time. Why should I order from you again?',
      "OK… that's better. Can you send me that in an email?",
    ),
  },
  raise: {
    openers: L("Come in, have a seat. You wanted to talk to me about something?", "Hi! So, what's this meeting about?"),
    followUps: L(
      'What have you achieved this year?',
      'Can you give me a specific example?',
      'What salary did you have in mind?',
      "The budget is tight this year. Why now?",
      'What extra responsibilities would you take on?',
      "Let me think about it. What if we review it in three months?",
    ),
  },
  'boss-idea': {
    openers: L("I've got five minutes. What's your idea?", "You said you had an idea? Go ahead, I'm listening."),
    followUps: L(
      'What problem does it solve?',
      'How much will it cost?',
      'How long would it take?',
      'What are the risks?',
      'Who else needs to be involved?',
      'How will we measure if it works?',
      'Can you send me a one-page summary?',
    ),
  },
  'video-call': {
    openers: L("Hi — can you hear me? I think… sorry, you're frozen.", "Hello? Hello? Sorry, I think you're on mute."),
    followUps: L(
      "Sorry, you broke up there. Could you say that again?",
      'Can you share your screen?',
      "I can't see your slides. Can you send them by email?",
      'Sorry, my dog is barking. Where were we?',
      'Shall we move on to the next point on the agenda?',
      "OK, let's wrap up. Can you summarise the next steps?",
    ),
  },
});

/** Professional reactions for business scenes, by vibe. */
export const EN_BUSINESS_REACTIONS: Record<'warm' | 'witty' | 'dramatic' | 'direct', Line[]> = {
  warm: L('Thanks, that’s really helpful.', 'Great, good to hear.', 'That makes sense, thank you.', 'I appreciate that.', 'Sounds good.'),
  witty: L('Well, that’s refreshingly honest.', 'Bold. I like it.', 'Noted — with interest.', 'Ah, the classic answer.', 'Interesting. Go on.'),
  dramatic: L('Wow, that’s big news!', 'Oh, this changes things!', 'Now we’re talking!', 'Hold on — really?', 'That’s fantastic!'),
  direct: L('Understood.', 'OK, noted.', 'Right.', 'Fine.', 'Clear.'),
};

export const EN_BUSINESS_HINTS: Line[] = L(
  "Let me get back to you on that.",
  'Could you clarify what you mean by…?',
  "I'd like to propose…",
  "That's a fair point. However,…",
  'Just to make sure I understand: …',
  'Would it be possible to…?',
  "From our side, the main priority is…",
  'To sum up, we agreed that…',
  "I'll follow up with an email.",
  'Sorry to interrupt, but…',
);

/** Extra rules only used in business scenes: correct but too blunt or informal for work. */
export const EN_BUSINESS_RULES: Bank['rules'] = [
  { re: /^I want (to )?/i, upgrade: (m) => `I'd like ${m[1] ?? ''}`.trimEnd(), why: '"I\'d like" sounds more polite and professional than "I want".' },
  { re: /^(send|give|tell|show) me\b/i, upgrade: (m) => `Could you ${m[1].toLowerCase()} me`, why: 'At work, turn orders into polite questions: "Could you send me…?"' },
  { re: /\byou must\b/i, upgrade: (m) => cap(m[0], 'you might want to'), why: '"You must" sounds like an order. Softer: "you might want to" / "could you…?"' },
  { re: /\b(no|nope|no way)[,.!]?$/i, upgrade: () => "I'm afraid that won't be possible", why: 'A plain "no" can sound rude in business. Soften it.' },
  { re: /\b(it's|it is) (your|the) fault\b/i, upgrade: (m) => cap(m[0], 'there seems to have been a misunderstanding'), why: 'Avoid blame in professional settings; focus on the problem.' },
  { re: /\bASAP\b/, upgrade: () => 'as soon as possible', why: 'In speech, "as soon as possible" (or a specific date) sounds more polite than "ASAP".' },
];

export const EN_EASY: Line[] = L(
  'Do you like it? Why?',
  'Is that good or bad?',
  'Tell me more, please.',
  'And you?',
  'What do you think?',
  'Really? Why?',
);

/** Real small-talk questions for when a scene's own questions run out (English). */
export const EN_CHAT: Line[] = L(
  'What did you do last weekend?',
  'Do you cook at home? What do you make?',
  "What's the best place to visit in your country?",
  'What kind of music do you like?',
  'Have you got any plans for this week?',
  'Do you prefer the beach or the mountains?',
  'What do you usually do after work?',
  'Do you like watching movies? What was the last one you saw?',
  "What's something you're really good at?",
  'If you had a free day tomorrow, what would you do?',
  'Do you have a favourite place in this city?',
  'What did you eat for breakfast today?',
  "What's the weather like where you're from?",
  'Are you a morning person or a night person?',
  "What's one thing you want to learn this year?",
);

/** For shop, café and hotel staff once their own questions run out. */
export const EN_SERVICE_CHAT: Line[] = L(
  'Is there anything else I can help you with?',
  'Have you been here before?',
  'Any plans for the rest of the day?',
  'Are you from around here?',
  'Is this your first time in the city?',
);

/** Business meetings once the agenda is done: wrap up like a real meeting. */
export const EN_BUSINESS_WRAP: Line[] = L(
  'OK, great. Is there anything else we should cover?',
  'Perfect. Could you send me a short summary by email?',
  "Thanks, this was really useful. Shall we talk again next week?",
  'Great. So what are the next steps on your side?',
);

/** Work small talk and networking once the scene's own questions run out. */
export const EN_WORK_SOCIAL: Line[] = L(
  'Which company are you with?',
  'What are you working on at the moment?',
  'Are you staying for the drinks later?',
  'Have you been to this city before?',
  'Do you travel much for work?',
  'How do you usually spend your weekends?',
);

/** Interview wrap-up once the interviewer's questions are done. */
export const EN_INTERVIEW_WRAP: Line[] = L(
  'Great. Is there anything else you would like us to know about you?',
  'Thank you. We will let you know by the end of the week. Any final questions?',
);

/** Playful scenes after their own questions. */
export const EN_PLAYFUL_CHAT: Line[] = L(
  'Hmm. And what would your best friend say about this?',
  'OK, final question: would you do it again?',
  'Be honest, are you joking with me?',
  'Fine. Convince me in one sentence.',
);

/** Same idea for business scenes. */
export const EN_BUSINESS_CHAT: Line[] = L(
  "What's the biggest project you're working on right now?",
  'How long have you been in your current role?',
  'What do you enjoy most about your job?',
  "What's a typical day like for you at work?",
  'Do you prefer working from home or in the office?',
  'How big is your team?',
  "What's the next step on your side?",
  'Is there anything you need from us to move forward?',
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

const PAST: Record<string, string> = {
  go: 'went', eat: 'ate', see: 'saw', have: 'had', buy: 'bought', make: 'made', do: 'did', come: 'came', take: 'took', get: 'got', meet: 'met',
  send: 'sent', write: 'wrote', speak: 'spoke', tell: 'told', give: 'gave', leave: 'left', sleep: 'slept', drink: 'drank', drive: 'drove', pay: 'paid', find: 'found', think: 'thought', begin: 'began', forget: 'forgot', lose: 'lost', spend: 'spent',
  watch: 'watched', play: 'played', visit: 'visited', work: 'worked', finish: 'finished', call: 'called', start: 'started', complete: 'completed', talk: 'talked', ask: 'asked', help: 'helped', clean: 'cleaned', cook: 'cooked', check: 'checked', fix: 'fixed', prepare: 'prepared', review: 'reviewed', update: 'updated', walk: 'walked', stay: 'stayed', travel: 'travelled', study: 'studied', try: 'tried', move: 'moved', open: 'opened', close: 'closed', email: 'emailed', present: 'presented', plan: 'planned', stop: 'stopped', wait: 'waited', listen: 'listened', arrive: 'arrived', change: 'changed', share: 'shared',
};
const PAST_RE = Object.keys(PAST).join('|');
const BASE: Record<string, string> = { went: 'go', saw: 'see', came: 'come', ate: 'eat', took: 'take', bought: 'buy', got: 'get', made: 'make', had: 'have', did: 'do', met: 'meet', said: 'say', told: 'tell', wrote: 'write', gave: 'give' };
const UNCOUNT: Record<string, string> = { informations: 'information', advices: 'advice', furnitures: 'furniture', homeworks: 'homework', luggages: 'luggage', equipments: 'equipment', feedbacks: 'feedback', knowledges: 'knowledge', moneys: 'money' };
const cap = (orig: string, s: string) => (/^[A-Z]/.test(orig) ? s[0].toUpperCase() + s.slice(1) : s);

export const EN_RULES: Bank['rules'] = [
  { re: /\b(make|made|making|makes) (a|the|our|my) (meeting)\b/i, upgrade: (m) => `${{ make: 'have', made: 'had', making: 'having', makes: 'has' }[m[1].toLowerCase()]} ${m[2]} ${m[3]}`, why: 'We "have" or "hold" a meeting, not "make" one.' },
  { re: /\b(do|did|doing|does) (a|the|some|many) (mistake|mistakes)\b/i, upgrade: (m) => `${{ do: 'make', did: 'made', doing: 'making', does: 'makes' }[m[1].toLowerCase()]} ${m[2]} ${m[3]}`, why: 'In English you "make" a mistake.' },
  { re: /\baccording to me\b/i, upgrade: (m) => cap(m[0], 'in my opinion'), why: '"According to" is for other sources. For yourself, say "in my opinion".' },
  { re: /\bI(?: am|'m) (working|living|studying) (here |there |at \w+ |in \w+ )?since\b/i, upgrade: (m) => `I've been ${m[1]} ${m[2] ?? ''}since`.replace('  ', ' '), why: 'With "since", use the present perfect: "I\'ve been working here since 2020".' },
  { re: /\bassist(ed)? (to|at) (the|a|our) (meeting|conference|event|presentation)\b/i, upgrade: (m) => `attend${m[1] ?? ''} ${m[3]} ${m[4]}`, why: 'To "attend" means to go to. "Assist" means to help.' },
  { re: /\bin the end of (the )?(month|week|year|day|meeting|quarter)\b/i, upgrade: (m) => `at the end of the ${m[2]}`, why: 'Use "at the end of" for a point in time.' },
  { re: /\brevert back\b/i, upgrade: () => 'get back to you', why: '"Revert back" sounds unnatural to most native speakers. Say "get back to you" or "reply".' },
  { re: /\b(on|at) the meeting\b/i, upgrade: () => 'in the meeting', why: 'You are "in" a meeting.' },
  { re: /\bI(?: am|'m) agree\b/i, upgrade: (m) => cap(m[0], 'I agree'), why: '"Agree" is a verb, so you don\'t need "am": "I agree".' },
  { re: /\b(he|she|it) don't\b/i, upgrade: (m) => `${m[1]} doesn't`, why: 'With he / she / it, use "doesn\'t".' },
  { re: /(?<!\b(?:does|did|do|can|could|will|would|should|must|might|may|doesn't|didn't|don't|won't|can't|cannot|let|make|help|to)\s)\b(he|she|it) (have(?! to\b)|go|want|like|need|live|work)\b/i, upgrade: (m) => `${m[1]} ${m[2] === 'have' ? 'has' : m[2] === 'go' ? 'goes' : m[2] + 's'}`, why: 'With he / she / it in the present, add -s to the verb (have → has).' },
  { re: /\b(my english|everything|it|this|that|my (?:job|work|room|food|house|family|life|city|country|teacher|boss|son|daughter|husband|wife)) (not )?(good|bad|expensive|cheap|big|small|hot|cold|busy|ok|fine|nice|different|difficult|easy|far|near|beautiful|boring|interesting|delicious)\b(?<!\b(?:make|makes|made|keep|find|found|get|got|is|was|looks|seems|sounds|feels|very|so) \S+ \S*)/i, upgrade: (m) => `${m[1]} is ${m[2] ?? ''}${m[3]}`, why: 'Don\'t forget the verb "be": "My English is not good", "Everything is expensive".' },
  { re: /\bI am hard work\b/i, upgrade: () => "I'm hard-working", why: 'Describe a person with "hard-working": "I\'m hard-working".' },
  { re: /\bI want (cut|book|buy|go|see|eat|try|change|make|ask|have|know|learn|return|pay)\b/i, upgrade: (m) => `I want to ${m[1]}`, why: 'After "want", use "to": "I want to book…".' },
  { re: /\b(\d+|two|three|four|five|six|ten|twenty|thirty|forty) (minute|hour|day|week|month|year)\b(?![-s])(?! (walk|drive|ride|break|meeting|call|trip|flight|commute|old|course|contract)\b)/i, upgrade: (m) => `${m[1]} ${m[2]}s`, why: 'More than one needs -s: "30 minutes", "two days".' },
  { re: /\bhow many (minute|hour|day|week|month|year|time|person|child)\b(?!s)/i, upgrade: (m) => `how many ${m[1] === 'person' ? 'people' : m[1] === 'child' ? 'children' : m[1] + 's'}`, why: 'After "how many", use the plural: "How many minutes?"' },
  { re: /\bbefore,? I (work|live|study|stay) (in|at)\b/i, upgrade: (m) => `before, I ${{ work: 'worked', live: 'lived', study: 'studied', stay: 'stayed' }[m[1].toLowerCase()]} ${m[2]}`, why: 'For finished past jobs or places, use the past: "Before, I worked in a hotel".' },
  { re: /\b(?:was|were) (?:good|nice|fine|great|ok|okay|boring|fun),? (?:and )?I (stay|go|eat|watch|visit|play|work|sleep|cook|rest)\b/i, upgrade: (m) => m[0].replace(new RegExp(`I ${m[1]}$`, 'i'), `I ${{ stay: 'stayed', go: 'went', eat: 'ate', watch: 'watched', visit: 'visited', play: 'played', work: 'worked', sleep: 'slept', cook: 'cooked', rest: 'rested' }[m[1].toLowerCase()]}`), why: 'You are talking about the past, so use the past tense: "I stayed home".' },
  { re: /^yes,? i like$/i, upgrade: () => "Yes, I'd like that", why: 'For an invitation, say "I\'d like that" (or "I like it" for something you enjoy).' },
  { re: /\bchilds\b/i, upgrade: () => 'children', why: '"Child" has an irregular plural: one child, two children.' },
  { re: /\bmy (stomach|head|back|leg|arm|tooth|throat|foot|knee|ear|eye|chest) hurt\b(?! me)/i, upgrade: (m) => `my ${m[1]} hurts`, why: 'With one thing (my stomach = it), add -s: "my stomach hurts".' },
  { re: /\byesterday night\b/i, upgrade: () => 'last night', why: 'We say "last night", not "yesterday night".' },
  { re: /\bI(?:'m| am) (teacher|nurse|doctor|engineer|student|driver|cook|chef|cleaner|manager|accountant|designer|developer|lawyer|cashier|waiter|receptionist|secretary|mechanic)\b/i, upgrade: (m) => `I'm ${/^[aeiou]/i.test(m[1]) ? 'an' : 'a'} ${m[1]}`, why: 'Jobs need "a" or "an": "I\'m a teacher", "I\'m an engineer".' },
  { re: /\bI (like|love|enjoy) very much (\w+)/i, upgrade: (m) => `I really ${m[1]} ${m[2] === 'cook' ? 'cooking' : m[2]}`, why: 'Put "very much" at the end, or say "I really like…": "I really like cooking".' },
  { re: /^where you (live|work|from|go)\b/i, upgrade: (m) => (m[1] === 'from' ? 'Where are you from' : `Where do you ${m[1]}`), why: 'Questions need a helper verb: "Where do you live?"' },
  { re: /^you (like|have|live|work|want|speak|know) (\w+)/i, upgrade: (m) => `Do you ${m[1]} ${m[2]}`, why: 'Start yes/no questions with "Do": "Do you like Doha?"' },
  { re: /^me ([a-z]+)$/i, upgrade: (m) => `I'm ${m[1][0].toUpperCase()}${m[1].slice(1)}`, why: 'Introduce yourself with "I\'m…" or "My name is…".' },
  { re: /\bI go to (?!the |work|school|bed|sleep)([A-Z]?[a-z]+)\b(?= *$)/i, upgrade: (m) => `I'm going to ${/^(philippines|netherlands|uk|usa|uae|maldives)$/i.test(m[1]) ? 'the ' : ''}${m[1][0].toUpperCase()}${m[1].slice(1)}`, why: 'For a trip happening now or soon, use "I\'m going to…".' },
  { re: /\b(I have|I've got) (\d+|one|two|three|four|five|six|seven|eight|nine|ten|many) years (experience)\b/i, upgrade: (m) => `${m[1]} ${m[2]} years of experience`, why: 'Say "years of experience": "I have 5 years of experience".' },
  { re: /\bI have (\d+) years(?: old)?\b(?! (?:of|in|as|at|working|teaching|experience|here|there|ago|old)\b)(?! (?:daughter|son|child|kid|boy|girl)\b)/i, upgrade: (m) => `I'm ${m[1]} years old`, why: 'In English, use "be" for age: "I\'m 25 (years old)".' },
  { re: /\bfrom (Philippines|Netherlands|United States|United Kingdom|United Arab Emirates|UAE|USA|UK|Maldives|Czech Republic|Dominican Republic)\b/, upgrade: (m) => `from the ${m[1]}`, why: 'Some country names need "the": the Philippines, the UK, the USA, the UAE.' },
  { re: /\bI (live|work|stay|study) ((?:in|at) \w+ |here |there )?(?:since|for) (\d+|two|three|four|five|six|seven|eight|nine|ten|many|a few) (years|months|weeks)\b/i, upgrade: (m) => `I've ${{ live: 'lived', work: 'worked', stay: 'stayed', study: 'studied' }[m[1].toLowerCase()]} ${m[2] ?? ''}for ${m[3]} ${m[4]}`, why: 'For something that started in the past and is still true, use the present perfect + "for": "I\'ve lived here for 5 years".' },
  { re: /\b(?:live|living|lived|work|working|worked|stay|staying) (?:in \w+ )?since (\d+|two|three|four|five|six|seven|eight|nine|ten|many|a few) (years|months|weeks)\b/i, upgrade: (m) => m[0].replace(/since/i, 'for'), why: 'Use "for" + a length of time ("for 5 years"), and "since" + a starting point ("since 2020").' },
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
  { re: new RegExp(`\\b(yesterday|last (?:week|night|year|month|weekend|monday|friday)|this morning|(?:two|three|\\d+) days ago),? (I|we|he|she|they) (${PAST_RE})\\b(?!(?<=\\bhave) (?:to|been)\\b)`, 'i'), upgrade: (m) => `${m[1]} ${m[2]} ${PAST[m[3].toLowerCase()]}`, why: 'For finished past time (yesterday, last week), use the past tense: "yesterday I finished".' },
  { re: new RegExp(`\\b(I|we|they) (${PAST_RE}) (?:\\w+ ){0,4}(yesterday|last (?:week|night|year|month|weekend))\\b`, 'i'), upgrade: (m) => m[0].replace(new RegExp(`\\b${m[2]}\\b`), PAST[m[2].toLowerCase()]), why: 'For finished past time (yesterday, last week), use the past tense.' },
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
