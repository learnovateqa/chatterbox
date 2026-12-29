/**
 * "Listening" layer for the free English mode. Without an AI key Chatty can't
 * truly understand, but it can still:
 *  - react to what the learner actually said ("A teacher? That's such an important job.")
 *  - answer the learner's questions in character (price, times, its own life…)
 *  - avoid asking about things the learner already told it.
 * Everything here is plain pattern matching, so it runs offline and instantly.
 */

const clean = (s: string) => s.trim().replace(/\s+/g, ' ');
const strip = (s: string) => s.replace(/[.,!?;:]+$/g, '').trim();
const capFirst = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
/** "my cooking" → "your cooking", so Chatty can repeat the learner's words back. */
const flip = (s: string) =>
  s
    .replace(/\bmy\b/gi, 'your')
    .replace(/\bmine\b/gi, 'yours')
    .replace(/\bme\b/gi, 'you')
    .replace(/\bmyself\b/gi, 'yourself')
    .replace(/\bI\b/g, 'you');
const pickOne = <T,>(xs: T[]): T => xs[Math.floor(Math.random() * xs.length)];

/* ------------------------------------------------------------------ */
/* Topics: what has the learner already told us?                       */
/* ------------------------------------------------------------------ */

/** `ask` spots a follow-up question's topic; `said` spots the learner covering it. */
const TOPICS: { ask: RegExp; said: RegExp }[] = [
  { ask: /\bwhat'?s your name|name for the order|what name\b/i, said: /\b(my name|i'?m called|call me|name is)\b/i },
  { ask: /\bwhere are you from|from originally\b/i, said: /\b(i'?m|i am|i come|we are|we'?re) from\b|\bborn in\b/i },
  { ask: /\bwhat do you do\b|work or study|your job\b/i, said: /\bi (work|study|teach)\b|\bi'?m (a|an) [a-z]+|\bi am (a|an) [a-z]+|\bmy job\b|\bstudent\b|\bretired\b|\bunemployed\b/i },
  { ask: /\bweekend\b|free time|for fun\b|hobb/i, said: /\bi (really )?(like|love|enjoy)\b|\bhobb|\bweekend/i },
  { ask: /\bhow long have you (lived|been)\b/i, said: /\b(for|since) (\d+|a|an|one|two|three|four|five|six|seven|eight|nine|ten|many|a few)\b|\b\d+ (years|months)\b/i },
  { ask: /\bbrothers or sisters|family|children|kids\b/i, said: /\b(brother|sister|siblings?|only child|married|husband|wife|children|kids|son|daughter)\b/i },
  { ask: /\bfavou?rite food\b/i, said: /\b(food|eat|pizza|rice|pasta|chicken|fish|adobo|biryani|sushi|curry|burger)\b/i },
  { ask: /\bwhy are you learning english\b/i, said: /\b(because|for (my )?(work|job|study|exam|family|travel)|celpip|ielts|toefl|canada|move)\b/i },
  { ask: /\bwhat size\b/i, said: /\b(small|medium|large|regular|tall|grande|venti)\b/i },
  { ask: /\bany milk\b/i, said: /\b(milk|oat|almond|soy|black|no milk)\b/i },
  { ask: /\bfor here or to go\b/i, said: /\b(for here|to go|take ?away|here please)\b/i },
  { ask: /\banything to eat\b/i, said: /\b(cake|muffin|croissant|sandwich|cookie|nothing to eat|just the)\b/i },
  { ask: /\bcard or cash\b/i, said: /\b(card|cash|apple pay|pay by)\b/i },
  { ask: /\bhow many (bags|nights)\b/i, said: /\b(\d+|one|two|three|four|five) (bags?|suitcases?|nights?)\b/i },
  { ask: /\bwindow seat or an aisle\b/i, said: /\b(window|aisle)\b/i },
  { ask: /\bhow long are you planning to stay\b/i, said: /\b(\d+|one|two|three|a) (days?|weeks?|months?)\b/i },
  { ask: /\bpurpose of your visit\b/i, said: /\b(holiday|vacation|business|visit(ing)?|tourism|work|study)\b/i },
  { ask: /\bsomething to drink\b/i, said: /\b(water|juice|coffee|tea|wine|soda|coke|drink)\b/i },
  { ask: /\ballergies\b/i, said: /\ballerg/i },
  { ask: /\bdo you have the receipt\b/i, said: /\breceipt\b/i },
  { ask: /\brefund or an exchange\b/i, said: /\b(refund|exchange|money back)\b/i },
  { ask: /\bstrengths\b/i, said: /\b(strength|good at|i'?m (very )?(organi[sz]ed|hard-?working|patient|creative|reliable))\b/i },
  { ask: /\bweakness\b/i, said: /\bweakness\b/i },
  { ask: /\bbreakfast\b/i, said: /\bbreakfast\b/i },
  { ask: /\bfirst time|been here before|visited us before\b/i, said: /\b(first time|been here|before|never been|third time|second time)\b/i },
  { ask: /\bare you sure\b/i, said: /\b(i'?m|i am) sure\b/i },
  { ask: /\bare you busy\b/i, said: /\bbusy\b/i },
  { ask: /\bwhat'?s wrong with it\b/i, said: /\b(too (small|big|short|long)|broken|damaged|doesn'?t (work|fit)|wrong|hole|stain)\b/i },
  { ask: /\bwhy is it late\b/i, said: /\bbecause\b/i },
  { ask: /\bwhen will it be ready\b/i, said: /\b(in|by|next) (\w+ )?(days?|weeks?|monday|tuesday|wednesday|thursday|friday|month)\b/i },
  { ask: /\bextra cost\b/i, said: /\b(extra cost|no cost|free of charge|for free)\b/i },
  { ask: /\bdo you like living\b|\bhow do you like it here\b/i, said: /\b(love|like|enjoy) (it )?(here|living|doha|the city)\b|\b(love|like) it\b/i },
  { ask: /\bmiss most\b/i, said: /\bmiss\b/i },
  { ask: /\bhow would you like your steak\b/i, said: /\b(rare|medium|well done)\b/i },
  { ask: /\bwhere are you from|from originally\b/i, said: /\b(from|moved here|philippines|india|pakistan|egypt|manila|nepal|sri lanka|kenya|china|brazil|mexico)\b/i },
  { ask: /\bwhat do you do\b|\bwork or study\b/i, said: /\b(i teach|i work|i'?m an? |i am an? |i am (teacher|nurse|student|doctor|engineer)|my job)\b/i },
  { ask: /\bhow long have you lived\b/i, said: /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|a few) (years?|months?)\b/i },
  { ask: /\bdo you have (any )?(children|kids)\b/i, said: /\b(kids|children|childs|son|daughter)\b/i },
  { ask: /\bwhich talk\b/i, said: /\btalk\b/i },
  { ask: /\bwhere did you (get|buy) them\b/i, said: /\b(bought|got|found) (them|it)\b/i },
  { ask: /\bwhere are you taking them\b/i, said: /\b(to my|for my|taking them)\b/i },
  { ask: /\bwhere are you flying\b/i, said: /\b(flying|going) to\b/i },
  { ask: /\bhow is everything tasting\b/i, said: /\b(bill|check)\b/i },
  { ask: /\bdo you have a fever\b/i, said: /\b(fever|temperature)\b/i },
  { ask: /\bhow long have you (felt|had)\b/i, said: /\b(for|since) (a|an|one|two|three|four|five|\d+) (days?|weeks?|hours?)\b|\bdays? ago\b|\byesterday\b/i },
  { ask: /\bwhat seems to be the problem|what'?s wrong\b/i, said: /\b(pain|hurt|headache|fever|cough|sick|ill|broke|problem)\b/i },
  { ask: /\bbring the bill|paying together\b/i, said: /\b(bill|check|pay)\b/i },
  { ask: /\bdessert\b/i, said: /\b(bill|check|dessert|cake)\b/i },
  { ask: /\bready to order\b/i, said: /\b(i'?ll have|i will have|i'?d like|can i (have|get)|recommend)\b/i },
  { ask: /\bhow many nights\b/i, said: /\bnights?\b/i },
  { ask: /\bwhat did you finish|what have you finished\b/i, said: /\b(finish|finished|done|completed)\b/i },
  { ask: /\btable for how many\b/i, said: /\btable for\b/i },
  { ask: /\bwhat name is the booking|name for the order\b/i, said: /\b(name|under|booking for)\b/i },
  { ask: /\bexperience\b/i, said: /\b(\d+|one|two|three|four|five|ten) years?\b.*\b(experience|working|teaching)\b|\bexperience\b/i },
];

/** Follow-ups that only make sense once the learner has said something specific. */
const NEEDS: { ask: RegExp; said: RegExp }[] = [
  { ask: /\bsteak\b/i, said: /\bsteak\b/i },
  { ask: /\bhow is everything tasting\b/i, said: /\b(i'?ll have|will have|i'?d like|would like|can i (have|get)|order)\b/i },
  { ask: /\bis everything ok with your room\b/i, said: /\broom\b/i },
  { ask: /\bbring the bill|paying together or separately\b/i, said: /\b(delicious|tasty|full|finished|that was|bill|check|pay|done|lovely meal)\b/i },
  { ask: /\bdessert menu\b/i, said: /\b(i'?ll have|i will have|i'?d like|delicious|tasty|full)\b/i },
];

/** True when this follow-up asks about something the learner already covered (or doesn't fit yet). */
export function alreadyAnswered(followUp: string, userLines: string[]): boolean {
  const n = NEEDS.find((x) => x.ask.test(followUp));
  if (n && !userLines.some((u) => n.said.test(u))) return true;
  return TOPICS.some((x) => x.ask.test(followUp) && userLines.some((u) => x.said.test(u)));
}

/** True when Chatty already asked about the same topic in other words ("first time visiting?" ≈ "been here before?"). */
export function topicAsked(followUp: string, aiLines: string[]): boolean {
  return TOPICS.some((x) => x.ask.test(followUp) && aiLines.some((a) => x.ask.test(a)));
}

export const isBounce = (q: string) => BOUNCE.test(q);

/* ------------------------------------------------------------------ */
/* Echo: react to the content of the learner's line                    */
/* ------------------------------------------------------------------ */

const JOB_REACT: [RegExp, string[]][] = [
  [/teach|tutor|lecturer|professor/, ["A teacher? That's such an important job.", 'Teaching! You must be very patient.']],
  [/nurse|doctor|caregiver|carer|midwife|dentist|pharmacist/, ['Wow, you help people every day. That’s amazing.', 'That must be a tiring job, but so important!']],
  [/engineer|developer|programmer|it\b|technician/, ['Oh, so you’re the clever one with computers!', 'That sounds like a great job.']],
  [/driver|chef|cook|waiter|waitress|cashier|cleaner|housekeeper|nanny|domestic/, ['That’s hard work. Respect!', 'You must be on your feet all day!']],
  [/student/, ['A student! What a great time to learn.', 'Oh nice, studying is a big job too!']],
  [/manager|supervisor|director|accountant|admin|assistant|secretary|sales/, ['Sounds like a busy job!', 'Oh nice, I bet you’re very organised.']],
];

const FEEL: [RegExp, string][] = [
  [/\b(tired|exhausted|sleepy)\b/i, 'Oh no, you must be tired! I hope you can rest tonight.'],
  [/\b(stressed|worried|nervous|anxious)\b/i, "Aw, don't worry. You're doing great."],
  [/\b(sad|upset|lonely|homesick)\b/i, "Oh, I'm sorry to hear that."],
  [/\b(happy|great|excited|good|fine|well)\b/i, "That's great to hear!"],
  [/\b(sick|ill|headache|cold|fever)\b/i, 'Oh no, I hope you feel better soon!'],
];

const STOP_LIKE = /^(it|that|this|them|so|very|too|the same)\b/i;
/** Keep only the place name: "Doha since 5 years" → "Doha". */
const PLACE_STOP = /^(since|for|with|and|but|now|because|now|right|already|about|almost|nearly|last|this|my|the|a|in|at|on|to|city|country|\d+)$/i;
const placeName = (raw: string) => {
  const words: string[] = [];
  for (const w of raw.split(' ')) {
    if (PLACE_STOP.test(w) || words.length >= 3) break;
    words.push(w);
  }
  const name = words.join(' ').replace(/\b\w/g, (c) => c.toUpperCase()).replace(/\b(Usa|Uk|Uae)\b/g, (x) => x.toUpperCase());
  return /^(Philippines|Netherlands|United States|United Kingdom|United Arab Emirates|UAE|USA|UK|Maldives|Czech Republic|Dominican Republic)$/.test(name) ? `the ${name}` : name;
};

type Echo = { line: string; ask?: string; name?: string; weak?: boolean; repeat?: boolean };
type Detector = (t: string, ctx: { business: boolean; scene: string; lastAi: string }) => Echo | null;

const JOB_ASK: [RegExp, string[]][] = [
  [/teach|tutor|lecturer|professor/, ['What do you teach?', 'Do you teach children or adults?']],
  [/nurse|doctor|caregiver|carer|midwife|dentist|pharmacist/, ['Do you work in a hospital?', 'Do you work long shifts?']],
  [/engineer|developer|programmer|it\b|technician/, ['What kind of projects do you work on?']],
  [/student/, ['What are you studying?']],
];

/** Service scenes: a short answer to Chatty's question is just repeated back ("Oat milk, perfect!"). */
const SERVICE = ['coffee', 'airport', 'hotel', 'restaurant', 'shopping', 'directions', 'phone', 'rent', 'doctor'];
const SHORT_OK = ['perfect!', 'great!', 'lovely!', 'no problem.'];

const NOT_NAME = /^(from|fine|good|okay|ok|not|very|so|here|happy|tired|sorry|a|an|the|and|i|im|me|going|just|really|working|looking|in|at|on|done|ready|back|new|married|single|learning|trying|sure|glad|well|great|busy|hungry|late|feeling|teacher|nurse|doctor|engineer|student|living|staying|still|also|thinking|calling|interested|excited|sick|bored|alright|thirsty|cold|hot|okay|fine|pleased|delighted|happy|lost|finished|leaving|moving|pretty|quite|so|too|afraid|not|no|yes|good|thank|thanks|always|never|usually|sometimes|from)$/i;

const DETECTORS: Detector[] = [
  // "My English is not good" → encourage
  (t) => (SELF_DOUBT.test(t) ? { line: "Hey, your English is good! You're doing really well. Take your time." } : null),
  // Family member is sick
  (t) => (/\bmy (baby|son|daughter|kids?|child|children|mother|mom|mum|father|dad|husband|wife|sister|brother) (is|are|was|got) (sick|ill|unwell|not well|in (the )?hospital)\b/i.test(t) ? { line: "Oh no, I'm so sorry! Of course, family comes first. I hope they feel better soon." } : null),
  // Compliments
  (t) => (/^(nice|beautiful|lovely|great|amazing|cool) (photos?|pictures?|place|house|home|office|room|food|coffee|dress|shirt|shoes)\b/i.test(t) ? { line: pickOne(['Aww, thank you!', 'Oh, thank you so much!']) } : null),
  // Spelling a name: "a n a"
  (t, c) => {
    const m = t.match(/^(?:yes,? |it'?s |its )?((?:[a-z][ -]){2,}[a-z])$/i);
    if (!m) return null;
    const spelled = m[1].replace(/[ -]/g, '').toUpperCase().split('').join('-');
    return { line: `Perfect, ${spelled}. Thank you!`, repeat: /\bnumber|email\b/i.test(c.lastAi) };
  },
  // "I have a booking" with no name yet
  (t, c) => (['hotel', 'restaurant'].includes(c.scene) && /\b(i|we) (have|got|made) (a |an )?(booking|reservation)\b/i.test(t) && !/\b(under|name|for \w+ at)\b/i.test(t) ? { line: 'Great!', ask: 'What name is the booking under?' } : null),
  // Phone service: "i want cut my hair"
  (t, c) => {
    if (c.scene !== 'phone') return null;
    const what = /\b(cut|haircut|trim)\b/i.test(t) ? 'A haircut' : /\b(colou?r|dye)\b/i.test(t) ? 'A colour' : /\bnails?\b/i.test(t) ? 'Nails' : /\bcleaning\b/i.test(t) ? 'A cleaning' : null;
    return what ? { line: `${what}, lovely!` } : null;
  },
  // Short answer to a social/work question: "sales", "hr"
  (t, c) => {
    if (!/\b(which team|what team|department|working on|what do you do|your job|what kind of work)\b/i.test(c.lastAi) || /weakness/i.test(c.lastAi) || t.split(' ').length > 3 || isQuestion(t) || /^(yes|no|ok|good|fine|um|not)/i.test(t)) return null;
    const said = strip(t).replace(/^(in |the |in the )/i, '').replace(/ team$/i, '');
    if (!said || BOUNCE.test(t)) return null;
    const nice = said.length <= 3 ? said.toUpperCase() : capFirst(said);
    return { line: pickOne([`${nice}, nice!`, `Oh, ${said.length <= 3 ? nice : said}! Cool.`]) };
  },
  // Rent: haggling
  (t, c) => (c.scene === 'rent' && /\b(expensive|too much|a lot|high|pricey)\b/i.test(t) && !isQuestion(t) ? { line: "Hmm, it's a fair price for this area, but I'm happy to talk." } : null),
  // Something went wrong with the order / room
  (t, c) => (SERVICE.includes(c.scene) && /\b(not what i ordered|wrong (order|dish|food|drink|room|size)|is cold|too (salty|spicy|cold)|hair in|dirty|doesn'?t work|not working|broken|no hot water|hole|stain|torn|ripped|problem|missing|scratch(ed)?)\b/i.test(t) && !isQuestion(t) ? { line: c.scene === 'hotel' ? "Oh, I'm so sorry! I'll send someone up right away." : c.scene === 'shopping' ? pickOne(["Oh no, I'm sorry about that! Let's sort it out.", "Oh dear, I'm sorry! We can definitely help."]) : "Oh, I'm so sorry about that! I'll fix it right away." } : null),
  // Drinks/food ordered without "have": "just water for me and a coke for my husband"
  (t, c) => {
    if (!['coffee', 'restaurant'].includes(c.scene) || isQuestion(t)) return null;
    const items = [...t.matchAll(/(?:^|and |just |, )(?:an? |one |two |some )?([a-z]+(?: [a-z]+)?) for (?:me|my \w+|him|her|the kids?)\b/gi)].map((m) => strip(m[1]).replace(/^(just|and|a|an|one|some) /i, ''));
    if (!items.length) return null;
    return { line: `${capFirst(items.join(' and '))}, coming right up!` };
  },
  // Doctor: symptoms and causes
  (t, c) => {
    if (c.scene !== 'doctor') return null;
    if (/\b(ate|eat|eaten|drank|food|chicken|fish|seafood)\b/i.test(t) && t.split(' ').length > 2) return { line: 'Ah, that could be it. Maybe something you ate didn’t agree with you.' };
    const syms = [...new Set([...t.matchAll(/\b(fever|temperature|cough|headache|stomach ?ache|sore throat|vomit\w*|diarrh\w*|dizzy|rash|pain)\b/gi)].map(([, x]) => (/fever|temperature/i.test(x) ? 'a fever' : /vomit/i.test(x) ? 'vomiting' : /stomach/i.test(x) ? 'stomach pain' : /^(headache|cough|rash)$/i.test(x) ? `a ${x.toLowerCase()}` : x.toLowerCase())))];
    if (syms.length) return { line: `OK, ${syms.join(' and ')}. ${pickOne(['Thanks for telling me.', "I'm sorry, that's not nice."])}` };
    if (/\b(hurts?|aches?|sore)\b/i.test(t)) return { line: "Oh, I'm sorry. That doesn't sound nice." };
    if (/\b(since|for|from) (yesterday|last night|this morning|yesterday night|\w+ days?|a week|two days|three days)\b/i.test(t) || /^(since|for) \w+/i.test(t)) return { line: 'OK, I see.' };
    return null;
  },
  // "Where are you from?" → just "philippines"
  (t, c) => {
    if (!/where are you from|from originally|which country/i.test(c.lastAi) || t.split(' ').length > 4 || isQuestion(t)) return null;
    const place = placeName(t.replace(/^(i'?m |i am |from |the )+/i, '').replace(/\s*(please|originally)$/i, ''));
    return place && /^[a-z ]+$/i.test(place.replace(/^the /i, ''))
      ? { line: pickOne([`Oh, ${place}! How cool.`, `${capFirst(place)}, wow! I've heard the food is amazing.`]), ask: `What do you miss most about ${place}?` }
      : null;
  },
  // Moved from somewhere: "i moved here from manila"
  (t) => {
    const m = t.match(/\bmoved (?:here |to \w+ )?from (?:the )?([A-Za-z][\w-]*(?: [A-Za-z][\w-]*){0,2})/i);
    const place = m && placeName(m[1]);
    return place ? { line: `Oh, from ${place}! ${pickOne(['What a big move.', 'That’s a big change!'])}`, ask: `What do you miss most about ${place}?` } : null;
  },
  // Teaching: "i teach english to adults"
  (t) => (/\bi (teach|am teaching|'m teaching)\b/i.test(t) ? { line: 'Oh, you’re a teacher! You must be very patient.', ask: /\b(adults?|kids|children|students)\b/i.test(t) ? 'Do you enjoy it?' : 'Who do you teach?' } : null),
  // Kids' ages: "my son is 8 and my daughter 5"
  (t) => (/\bmy (son|daughter|kids?|children|boy|girl)\b.*\b\d+\b/i.test(t) ? { line: pickOne(['Aw, lovely ages!', 'Aw, they must keep you busy!']) } : null),
  // "I like very much cook" (A1 word order)
  (t) => {
    const m = t.match(/\bi (?:like|love|enjoy) (?:very much|so much|a lot) ([a-z]+(?: [a-z]+)?)/i);
    if (!m) return null;
    const thing = m[1].replace(/^cook$/i, 'cooking').replace(/^read$/i, 'reading').replace(/^swim$/i, 'swimming').replace(/^dance$/i, 'dancing');
    return { line: `Oh, you love ${thing}? Me too!`, ask: /cook/.test(thing) ? "What's your best dish?" : undefined };
  },
  // "Nice to meet you" → "Nice to meet you too!"
  (t) => (/\b(nice|good|great|pleased) to meet you\b/i.test(t) ? { line: pickOne(['Nice to meet you too!', 'You too!']) } : null),
  // Handing something over: "here is my passport", "here you are"
  (t) => (/^((ok|okay|sure|yes|yeah),? )?(here (is|are|it is|you are|you go)|this is my (passport|ticket|card|receipt|id))\b/i.test(t) ? { line: pickOne(['Thank you.', 'Thanks, perfect.']) } : null),
  // Answering "What's your name?" / "Can I take your name?" with just the name
  (t, c) => {
    if (!/\b(your name|take your name|name for the order|what name|spell that|booking under)\b/i.test(c.lastAi) || t.split(' ').length > 5 || /\b(my name|i'?m|im|me)\b/i.test(t) || isQuestion(t)) return null;
    const first = t.match(/^([a-z][a-z'-]+)/i)?.[1];
    if (!first || /^(yes|no|ok|okay|it|its|sorry|um|my|the|a|card|cash|small|medium|large|here|to|for|please|thanks|thank|fine|good|coffee|tea|latte|water|sure|how|what|where|when|why|who|which|can|do|is)$/i.test(first)) return null;
    const nm = t.split(' ').slice(0, 2).filter((w) => !/^(please|thanks)$/i.test(w)).map((w) => capFirst(w.toLowerCase())).join(' ');
    if (/\bbooking|reservation|under\b/i.test(c.lastAi)) return { line: `Let me check… yes, ${nm}, I have your booking here!` };
    return { line: `Thank you, ${capFirst(first.toLowerCase())}!`, name: capFirst(first.toLowerCase()) };
  },
  // Phone numbers and emails
  (t, c) => ((/\b(number|email)\b/i.test(c.lastAi) || /\bmy (phone |mobile )?(number|email)\b/i.test(t)) && /\d{3,}|@/.test(t) ? { line: "Thank you, I've got that." } : null),
  // Travel: "I'm flying to Toronto", "going to Dubai"
  (t) => {
    const m = t.match(/\b(?:flying|going|go|fly|travell?ing|heading|off) to ([A-Za-z][\w-]*(?: [A-Za-z][\w-]*){0,2})/i);
    const place = m && placeName(m[1]);
    return place && !isQuestion(t) && !/^(the (?!philippines|netherlands|uk|usa|us|uae|maldives|united)|work|school|bed|sleep|home|church|class|university|college|my |a |an )/i.test(place) ? { line: pickOne([`${capFirst(place)}, lovely!`, `Oh, ${place}! Nice.`]) } : null;
  },
  // Staying with family / at a hotel
  (t, c) => (/where will you be staying|where are you staying/i.test(c.lastAi) && /\b(sister|brother|mother|mum|mom|father|dad|aunt|uncle|cousin|friend|family|parents)\b/i.test(t) ? { line: pickOne(['Oh, lovely, with family!', 'How nice!']) } : null),
  (t) => (/\b(at|with) (my )?(sister|brother|mother|mum|mom|father|dad|aunt|uncle|cousin|friend|family|parents)'?s?\b/i.test(t) && /\b(stay|staying|at|with)\b/i.test(t) && t.split(' ').length <= 8 ? { line: pickOne(['Oh, lovely, with family!', 'How nice!']) } : null),
  // Purpose of a trip
  (t, c) => (/purpose of your visit/i.test(c.lastAi) && /\b(holiday|vacation|tourism|business|work|visit|family|study|conference)\b/i.test(t) ? { line: /business|work|conference/i.test(t) ? 'A work trip, OK.' : /study/i.test(t) ? 'To study, OK.' : /family|parents|mother|father/i.test(t) ? 'Visiting family, lovely!' : 'A holiday, lovely!' } : null),
  // Name ("my name is Maria", "hi im maria", A1: "me maria")
  (t, c) => {
    const askedName = /\b(your name|who are you)\b/i.test(c.lastAi);
    const m =
      t.match(/\b(?:my name is|my name's|i'?m called|call me|this is)\s+([a-z][a-z'-]+)/i) ??
      t.match(/^(?:(?:hi|hello|hey)[,! ]+)?(?:i'?m|im|i am) ([a-z][a-z'-]+)(?=$|[ ,.!]+(?:nice|and|pleased|from|it'?s|good|great)\b)/i) ??
      (askedName ? t.match(/^(?:hi |hello )?(?:me|i|name|my name)[,: ]+([a-z][a-z'-]+)$/i) : null);
    if (!m) return null;
    const name = capFirst(m[1].toLowerCase());
    if (NOT_NAME.test(name) || /(ing|ed|ly)$/i.test(name)) return null;
    return { line: pickOne([`Nice to meet you, ${name}!`, `${name}! What a lovely name.`, `Great to meet you, ${name}.`]), name };
  },
  // Booking name (hotel, restaurant, phone)
  (t) => {
    const m = t.match(/\b(?:reservation|booking|table|room)\b.*?\b(?:under|for|in the name of|name is)\s+(?:mr\.? |mrs\.? |ms\.? )?([a-z]+(?: [a-z]+)?)$/i);
    if (!m || /^(two|three|four|one|five|six|\d+|tonight|today|tomorrow)\b/i.test(m[1])) return null;
    const who = m[1].replace(/\b\w/g, (c) => c.toUpperCase());
    return { line: `Let me check… yes, ${who}, I have your booking here!` };
  },
  // Table for N
  (t, c) => {
    const m = c.scene === 'restaurant' && t.match(/\btable for (\w+)/i);
    return m ? { line: `A table for ${m[1].toLowerCase()}, of course. Right this way!` } : null;
  },
  // Ordering an item
  (t, c) => {
    if (!['coffee', 'restaurant'].includes(c.scene)) return null;
    const m = t.match(/\b(?:have|get|order|like|take)\s+(?:an? |one |the |some |two |a cup of |a glass of )?([a-z][a-z ]{1,25}?)(?:,| please|\s*$|\s*\?|\.| and| with| but| without| medium| rare| well)/i);
    if (!m || /^(the bill|bill|check|a table|table|it|that|this|menu|the menu|look)$/i.test(m[1].trim())) return null;
    const item = strip(m[1]).replace(/^(a|an|the)\s+/i, '');
    const extra = t.match(/\bwithout ([a-z]+(?: [a-z]+)?)/i)?.[1];
    const how = t.match(/\b(medium rare|medium|rare|well done)\b/i)?.[1];
    if (c.scene === 'restaurant') return { line: `${pickOne([`The ${item}, great choice!`, `Lovely, one ${item}.`])}${how ? ` ${capFirst(how)}, perfect.` : ''}${extra ? ` No ${strip(extra).replace(/\s+please$/i, '')}, no problem.` : ''}` };
    return { line: pickOne([`One ${item}, coming right up!`, `${capFirst(item)}, great choice!`]) };
  },
  // From
  (t) => {
    const m = t.match(/\b(?:i'?m|i am|i come|we'?re|we are|im) (?:originally )?from (?:the )?([A-Za-z][\w-]*(?: [A-Za-z][\w-]*){0,3})/i);
    const place = m && placeName(m[1]);
    if (!place) return null;
    return {
      line: pickOne([`Oh, ${place}! I've always wanted to go there.`, `${capFirst(place)}, wow! I've heard the food is amazing.`, `Oh, from ${place}! How cool.`]),
      ask: pickOne([`What do you miss most about ${place}?`, `What's the food like in ${place}?`, `What's the best place to visit in ${place}?`]),
    };
  },
  // Live in
  (t) => {
    const m = t.match(/\bi (?:live|am living|'m living|have lived|'ve lived|have been living|'ve been living|stay|am staying) in ([A-Za-z][\w-]*(?: [A-Za-z][\w-]*){0,3})/i);
    const place = m && placeName(m[1]);
    if (!place) return null;
    const hasTime = /\b(for|since)\b|\byears?\b|\bmonths?\b/i.test(t);
    return { line: pickOne([`${capFirst(place)}! I've heard it's a great place to live.`, `Oh, ${place}, nice!`]), ask: hasTime ? `Do you like living in ${place}?` : `How long have you lived in ${place}?` };
  },
  // Job
  (t, c) => {
    const m =
      t.match(/\bi (?:work|am working|'m working) as an? ([a-z]+(?: [a-z]+)?)/i) ??
      t.match(/\bi(?:'m| am|m) an? ([a-z]+(?: [a-z]+)?)\b/i) ??
      t.match(/\bi(?:'m| am|m) (teacher|nurse|doctor|engineer|student|driver|cook|chef|cleaner|manager|accountant|designer|developer|programmer|lawyer|pharmacist|cashier|waiter|waitress|receptionist|secretary|caregiver|nanny|housewife|mechanic|electrician|salesman|architect)\b/i) ??
      t.match(/\bmy job is (?:an? )?([a-z]+(?: [a-z]+)?)/i);
    if (m) {
      const job = m[1].toLowerCase().replace(/ (in|at|and|for|but|from|i|so|because)$/, '');
      if (/^(little|bit|lot|good|big|new|very|bit|really|huge|great)\b/.test(job)) return null;
      const react = JOB_REACT.find(([re]) => re.test(job));
      const ask = JOB_ASK.find(([re]) => re.test(job));
      return {
        line: react ? pickOne(react[1]) : pickOne([`Oh, a ${job}! That sounds interesting.`, `A ${job}? Cool!`]),
        ask: ask ? pickOne(ask[1]) : c.business ? 'How long have you been doing that?' : 'Do you enjoy it?',
      };
    }
    const w = t.match(/\bi (?:work|am working|'m working) (?:in|at|for) (?:an? |the )?([\w ]{3,30}?)(?:[,.!]|$| and| but| as)/i);
    return w ? { line: c.business ? 'Oh nice, that sounds like a good place to work.' : 'Oh nice!', ask: 'What do you do there?' } : null;
  },
  // Plans and wishes: "I want to move to Canada"
  (t) => {
    const m = t.match(/\bi (?:want|would like|'d like|hope|plan|am planning|'m planning|am going|'m going) to (move|go|travel|live|work|study) (?:to|in) ([A-Za-z][\w-]*(?: [A-Za-z][\w-]*){0,2})/i);
    const place = m && placeName(m[2]);
    if (!place) return null;
    return { line: pickOne([`${capFirst(place)}! That's exciting.`, `Wow, ${place}! Big plans.`]), ask: pickOne([`Why ${place.replace(/^the /, 'the ')}?`, `When do you want to go to ${place}?`]) };
  },
  // Dislikes
  (t) => {
    const m = t.match(/\bi (?:don'?t|do not|didn'?t|dont) (?:really )?(?:like|enjoy|love) ([a-z][a-z ]{2,30}?)(?:[,.!]|$| because| but| and)/i);
    const thing = m && strip(flip(m[1]));
    if (!thing || STOP_LIKE.test(thing)) return null;
    return { line: pickOne([`Not a fan of ${thing}? Fair enough!`, `Ha, ${thing} isn't for everyone.`]), ask: 'So what do you like instead?' };
  },
  // Likes
  (t) => {
    const m = t.match(/\bi (?:really |also |usually |just |very much )?(?:like|love|enjoy|prefer) ([a-z][a-z ]{2,40}?)(?:[,.!]|$| because| but| and i| when| on| at the| very much| a lot)/i);
    const thing = m && strip(flip(m[1]));
    if (!thing || STOP_LIKE.test(thing) || /^(to|you|your|it very|it a)$/.test(thing) || /^(my|your|the|this) (company|job|team|school|office|work)$/i.test(thing)) return null;
    const ask = /cook/.test(thing)
      ? "What's your best dish?"
      : /movie|film|series|tv/.test(thing)
        ? "What's the last movie you watched?"
        : /read|book/.test(thing)
          ? "What's the best book you've read?"
          : /music|sing|song/.test(thing)
            ? 'Who is your favourite singer?'
            : /travel/.test(thing)
              ? "Where's the best place you've been?"
              : /football|basketball|sport|swim|run|gym|walk|hik/.test(thing)
                ? 'How often do you do that?'
                : 'How often do you do that?';
    return { line: pickOne([`Oh, ${thing}? Me too!`, `I love ${thing} too!`, `${capFirst(thing)}, nice!`]), ask };
  },
  // Length of time
  (t) => {
    const m = t.match(/\b(\d+|two|three|four|five|six|seven|eight|nine|ten|twenty|many) years\b/i);
    if (!m || !/\b(for|since|live|living|lived|here|work|working|experience|teaching|married)\b/i.test(t)) return null;
    return { line: pickOne([`Wow, ${m[1]} years! That's a long time.`, `${capFirst(m[1])} years, amazing!`]) };
  },
  // Family
  (t, c) => (!SERVICE.includes(c.scene) && /\b(i'?m|i am|im|i got|we are|we'?re) married\b|\bi have an? (husband|wife)\b|\bmy (husband|wife) (is|and i|works)\b/i.test(t) && !/\bnot married\b/i.test(t) ? { line: 'Aw, that’s lovely.', ask: /\b(kids|children|son|daughter)\b/i.test(t) ? undefined : 'Do you have any children?' } : null),
  (t) =>
    /\b(\d+|one|two|three|four|five) (kids|children|childs|sons|daughters|brothers|sisters)\b|\ba (son|daughter|brother|sister|baby)\b/i.test(t)
      ? { line: pickOne(['Aw, that’s lovely! A busy family.', 'How lovely! Family is everything.']), ask: /\b(kids|children|childs|son|daughter|baby)\b/i.test(t) ? 'How old are they?' : 'Are you close?' }
      : null,
  // Feelings — only about the learner themself ("I'm tired"), not "it is called sad napkin"
  (t, c) => {
    if (c.scene === 'doctor' || t.split(' ').length >= 12 || !/\b(i'?m|i am|im|i feel|i'?m feeling|i was|i got|i have an?)\b/i.test(t)) return null;
    const f = FEEL.find(([re]) => re.test(t));
    return f ? { line: f[1] } : null;
  },
  // Reasons
  (t) => (/\b(because(?! of)|so that|for my (work|job|family|exam))\b/i.test(t) && t.split(' ').length > 4 && t.split(' ').length < 18 ? { line: pickOne(['That makes sense!', 'Ah, I see. Good reason!']), weak: true } : null),
];

function echoes(t: string, ctx: { business: boolean; scene: string; lastAi: string }): Echo[] {
  const out: Echo[] = [];
  for (const d of DETECTORS) {
    const e = d(t, ctx);
    if (e) out.push(e);
    if (out.length === 2) break;
  }
  if (out.length > 1) {
    const strong = out.filter((e) => !e.weak && !(out.some((o) => o.name) && /^(nice to meet you too|you too)/i.test(e.line)));
    if (strong.length) return strong;
  }
  if (out.length) return out;
  const words = t.split(' ').length;
  // Plain yes / no
  if (/^here$/i.test(t) && /for here|to go/i.test(ctx.lastAi)) return [{ line: 'For here, lovely!' }];
  if (words <= 6 && /^(no|nope|nah|not really|no,? (thanks|thank you)|not yet|i don'?t)\b/i.test(t)) return [{ line: pickOne(['Oh, OK!', 'Fair enough!', 'No problem.']) }];
  if (/\b(thank|thanks|cheers)\b/i.test(t)) return [];
  if (words <= 4 && /^(yes|yeah|yep|yup|sure|of course|definitely|absolutely|ok|okay)\b/i.test(t)) return [{ line: pickOne(['Great!', 'Nice!', 'Oh, good!']) }];
  // Short answer to a service question: "oat milk" → "Oat milk, perfect!"
  if (
    SERVICE.includes(ctx.scene) && ctx.scene !== 'doctor' && words <= 6 && /\?/.test(ctx.lastAi) && !isQuestion(t) &&
    !/\b(thank|thanks|cheers|hi|hello|hey|bye|sorry|um|hmm|is|are|was|good|fine|great|works?)\b/i.test(t) &&
    (/^(to go|for here|take ?away)\b/i.test(t) || !/^(i|i'?m|my|it|it'?s|we|he|she|they|here|there|at|for|to|in|because|so|but|and|the|no|not|yes|yeah|maybe|well)\b/i.test(t))
  ) {
    let said = strip(t).replace(/\s+(please|yes|thanks|thank you)$/i, '').replace(/^(yes|yeah|ok|okay),? /i, '');
    if (/^here$/i.test(said) && /for here|to go/i.test(ctx.lastAi)) said = 'for here';
    if (/^money back$/i.test(said)) return [{ line: 'A refund, no problem.', weak: true }];
    return [{ line: `${capFirst(said)}, ${pickOne(SHORT_OK)}`, weak: true }];
  }
  return [];
}

/* ------------------------------------------------------------------ */
/* Answers: Chatty replies to the learner's questions in character     */
/* ------------------------------------------------------------------ */

type Ans = { re: RegExp; a: string[]; scenes?: string[] };

const ORDER_SCENES = ['coffee', 'restaurant'];
const ORDER_REPLIES = ['Sure, coming right up!', 'Of course! Great choice.'];
/** Ordering lines aren't questions, but in a café or restaurant they still need an answer. */
const ORDERING = /\b(?:can|could|may) i (?:have|get|order)\b|\bi'?d like\b|\bi(?:'ll| will) have\b|\bi want\b|\bplease\s*[.!?]?$/i;

/** Scene-specific answers come first, then Chatty's own "life" (Sam, the neighbour). */
const ANSWERS: Ans[] = [
  // Ordering
  { scenes: ['coffee'], re: /\bhow much|price|cost\b/i, a: ["That's four fifty, please.", "That'll be five dollars."] },
  { scenes: ['coffee'], re: /\bdo you have\b.*\b(cake|food|muffin|cookie|croissant|sandwich|snack)/i, a: ['Yes! Today we have chocolate cake and blueberry muffins.'] },
  { scenes: ['coffee'], re: /\b(sugar|sweet)/i, a: ["Sugar's on the counter, help yourself!"] },
  { scenes: ['coffee', 'hotel', 'restaurant'], re: /\bwi-?fi|password|internet\b/i, a: ["The Wi-Fi password is on your receipt. It's 'coffee123'!", 'Sure, the Wi-Fi password is on the card on your table.'] },
  { scenes: ['restaurant'], re: /\bwhat do you recommend|recommend|what'?s (good|popular|special)|specials?\b/i, a: ['The grilled chicken is very popular. And the chocolate cake is amazing!'] },
  { scenes: ['restaurant'], re: /\bhow much|price|cost|the bill|the check\b/i, a: ["Here's your bill. That's forty-two dollars altogether."] },
  { scenes: ['restaurant'], re: /\bvegetarian|vegan|halal|gluten|spicy\b/i, a: ["Yes, we have a few options. The pasta and the curry can be made that way."] },
  // Hotel
  { scenes: ['hotel'], re: /\bbreakfast\b/i, a: ["Breakfast is from seven to ten in the restaurant downstairs."] },
  { scenes: ['hotel'], re: /\bcheck.?out\b/i, a: ['Check-out is at twelve noon.'] },
  { scenes: ['hotel'], re: /\bcheck.?in\b/i, a: ['Check-in is from three o’clock.'] },
  { scenes: ['hotel'], re: /\bhow much|price|cost|per night\b/i, a: ["It's one hundred and twenty a night, with breakfast."] },
  { scenes: ['hotel'], re: /\b(pool|gym|parking|spa)\b/i, a: ["Yes, the $1 is on the ground floor. It's open until ten."] },
  // Airport
  { scenes: ['airport'], re: /\bgate\b/i, a: ['Your gate is B12. Boarding starts in forty minutes.'] },
  { scenes: ['airport'], re: /\bwhat time|when\b.*\b(board|leave|depart|flight)/i, a: ['Boarding starts at nine thirty.'] },
  { scenes: ['airport'], re: /\bhow (many|much)\b.*\b(bag|kilo|weight|luggage)/i, a: ['You can check one bag, up to twenty-three kilos.'] },
  { scenes: ['airport'], re: /\bdelay|late|on time\b/i, a: ['Right now the flight is on time.'] },
  // Shopping
  { scenes: ['shopping'], re: /\brefund|money back\b/i, a: ['Yes, we can refund it. Do you have the receipt?'] },
  { scenes: ['shopping'], re: /\bexchange|different size|another size|other colou?r\b/i, a: ['Of course! Let me check if we have it in stock.'] },
  { scenes: ['shopping'], re: /\bhow much|price|cost\b/i, a: ['It was twenty-nine ninety-nine.'] },
  { scenes: ['shopping'], re: /\b(?:in|a) (small|medium|large|extra large|xl|bigger|smaller|size \w+)\b|\bother sizes?\b/i, a: ['Let me check… yes, we have it! Would you like to try it on?'] },
  { scenes: ['shopping'], re: /\b(fitting room|changing room|try (it|this) on)\b/i, a: ['Of course, the fitting rooms are just over there.'] },
  // Directions
  { scenes: ['directions'], re: /\bwhere|how (do|can) i get|how far|which way\b/i, a: ["Go straight ahead, then turn left at the traffic lights. It's on your right.", "It's about five minutes on foot. Go past the bank and it's next to the pharmacy."] },
  // Doctor
  { scenes: ['doctor'], re: /\bis it serious|should i worry|dangerous\b/i, a: ["I don't think it's serious, but let's check to be sure."] },
  { scenes: ['doctor'], re: /\bmedicine|tablets?|pills?|prescription\b/i, a: ["I'll give you a prescription. Take one tablet twice a day after food."] },
  { scenes: ['doctor'], re: /\bhow long\b|\bwhen will\b/i, a: ['You should feel better in three or four days.'] },
  // Renting
  { scenes: ['rent'], re: /\b(bills?|utilities|electricity|water|internet)\b.*\b(included|extra)|\binclud/i, a: ['Water is included, but electricity and internet are extra.'] },
  { scenes: ['rent'], re: /\b(?:can you do|would you take|how about|what about|is) (\d[\d,]*)|\b(\d[\d,]{2,})\b.*\?|\bcan you (do|go) (lower|less)|\bdiscount|cheaper\b/i, a: ["Hmm, that's a bit low for me. I could do eighteen fifty, but that's my best price."] },
  { scenes: ['rent'], re: /\bhow much|rent|price|deposit\b/i, a: ["It's two thousand a month, and the deposit is one month's rent."] },
  { scenes: ['rent'], re: /\bparking|furnished|furniture|balcony|metro|bus|shops?\b/i, a: ["Yes, it's furnished, and there's a metro station five minutes away."] },
  { scenes: ['rent'], re: /\bpets?|cat|dog\b/i, a: ['Small pets are OK.'] },
  { scenes: ['rent'], re: /\bwhen can i (move|see|visit)|available\b/i, a: ["It's available from the first of next month."] },
  // Everyday requests
  { scenes: ['hotel', 'coffee', 'restaurant', 'airport'], re: /\b(wifi|wi-fi|password|internet)\b/i, a: ['The Wi-Fi is free! The password is on your card: sunshine123.'] },
  { scenes: ['hotel'], re: /\btowels?\b/i, a: ["Of course, I'll send fresh towels to your room."] },
  { scenes: ['hotel'], re: /\btaxi\b/i, a: ['Sure, I can call a taxi for you. It takes about ten minutes.'] },
  { scenes: ['directions'], re: /\bleft or right\b/i, a: ['Turn left at the bank, then it’s on your right.'] },
  { scenes: ['directions'], re: /\bhow (many|much) (minutes?|time)|how long\b/i, a: ['About ten minutes on foot.'] },
  // Restaurant extras
  { scenes: ['restaurant'], re: /\bsoup of the day|today'?s special|special\b/i, a: ["Today it's a creamy tomato soup. It's really good!"] },
  { scenes: ['restaurant'], re: /\bpay separately|separate (bills?|checks?)\b/i, a: ["Of course! I'll bring separate bills."] },
  { scenes: ['restaurant'], re: /\bpay together|one bill\b/i, a: ["Sure, one bill. I'll bring it now."] },
  { scenes: ['restaurant'], re: /\b(vegetarian|vegan|gluten|halal)\b/i, a: ['Yes, the pasta and the curry are both vegetarian, and everything is halal.'] },
  // Airport extras
  { scenes: ['airport'], re: /\b(take|bring|carry) (this|my|the|a)? ?(bag|backpack|suitcase)|hand (bag|luggage)|carry.?on\b/i, a: ['Yes, one small bag is fine as hand luggage.'] },
  { scenes: ['airport'], re: /\b(liquids?|water bottle|laptop|power ?bank)\b/i, a: ['Liquids must be under one hundred millilitres, and keep your laptop in your hand luggage.'] },
  // Doctor extras
  { scenes: ['doctor'], re: /\b(go to|back to|can i) (work|school)|\bwork tomorrow\b/i, a: ["I'd rest for a day or two. Drink lots of water, and come back if it gets worse."] },
  { scenes: ['doctor'], re: /\bwhat (can|should) i eat|can i eat\b/i, a: ['Keep it simple: rice, bananas, toast, and lots of water.'] },
  // Interview (Chatty is the interviewer)
  { scenes: ['interview'], re: /\btraining|courses?|learn|develop\b/i, a: ['Yes, we offer regular training, and every teacher gets a budget for courses.'] },
  { scenes: ['interview'], re: /\b(hours|schedule|work from home|remote|holiday)\b/i, a: ["It's nine to five, with one work-from-home day a week."] },
  { scenes: ['interview'], re: /\bnext step|when will i (know|hear)|hear back\b/i, a: ["We'll let you know by Friday."] },
  // Phone booking
  { scenes: ['phone'], re: /\bhow much|price|cost\b/i, a: ["It's eighty dollars, and you can pay on the day."] },
  { scenes: ['phone'], re: /\bhow long\b/i, a: ['It takes about forty-five minutes.'] },
  { scenes: ['phone'], re: /\bwhere|address|parking\b/i, a: ["We're at 24 King Street, next to the bank. There's free parking behind the building."] },
  { scenes: ['phone'], re: /\bwhat time|when|available|free\b/i, a: ['On {day} we have two thirty or four o’clock. Which is better for you?'] },
  // First day at work
  { scenes: ['workday'], re: /\b(bathroom|toilet|restroom|washroom)\b/i, a: ["It's down the hall, on the right."] },
  { scenes: ['workday'], re: /\b(kitchen|coffee|printer|my desk|desk|meeting room)\b/i, a: ["It's just over there, next to the windows."] },
  { scenes: ['workday'], re: /\b(lunch|eat)\b/i, a: ['Most of us eat at twelve thirty. There’s a great place across the street.'] },
  { scenes: ['workday'], re: /\b(wifi|wi-fi|password|laptop|computer|login)\b/i, a: ['IT will give you your laptop and password this morning.'] },
  { scenes: ['workday'], re: /\b(boss|manager|who do i)\b/i, a: ["That's Priya. She's really nice, I'll introduce you later."] },
  { scenes: ['workday'], re: /\bwhat time|finish|start|hours\b/i, a: ['We usually start at nine and finish at five thirty.'] },
  // Video call
  { scenes: ['video-call'], re: /\b(hear|hearing) me\b/i, a: ['Yes, I can hear you now!'] },
  { scenes: ['video-call'], re: /\bsee (my|the) (screen|slides?)|see me\b/i, a: ['Yes, I can see it now. Thanks!'] },
  { scenes: ['video-call'], re: /\bwhere were we|what were we\b/i, a: ['We were talking about the budget for next quarter.'] },
  // Complaint (Chatty is the unhappy customer)
  { scenes: ['complaint'], re: /\border number|reference|account number\b/i, a: ["Yes, it's 4-8-2-1-3."] },
  { scenes: ['complaint'], re: /\b(your )?(name|email|address)\b/i, a: ["It's Sam Taylor. My email is sam at example dot com."] },
  { scenes: ['complaint'], re: /\bwhat (was|is) (wrong|damaged|the problem)|which (item|product)\b/i, a: ['The box was broken and the lamp inside was cracked.'] },
  { scenes: ['complaint'], re: /\bwould you like|do you want|refund or\b/i, a: ['A replacement, please. But I need it this week.'] },
  // Delay (Chatty is the client)
  { scenes: ['delay'], re: /\bcan we|could we|is it ok|is that ok\b/i, a: ["Hmm, it's not ideal, but OK, if you can promise the new date."] },
  // Networking & small talk
  { scenes: ['networking', 'smalltalk'], re: /\bwhat do you do|your (job|role)|where do you work\b/i, a: ["I'm in sales at a software company. I've been there about five years."] },
  { scenes: ['networking', 'smalltalk'], re: /\bwhich team|what team|department\b/i, a: ["I'm in the marketing team, on the third floor."] },
  { scenes: ['networking'], re: /\bwhich talk|best talk|favou?rite talk\b/i, a: ['I loved the one about AI in customer service.'] },
  { scenes: ['networking'], re: /\bfirst time\b/i, a: ["No, it's my third time. It gets better every year!"] },
  { scenes: ['networking'], re: /\blinkedin|card|contact|connect\b/i, a: ["Sure! Here's my card. Let's stay in touch."] },
  // Playful scenes
  { scenes: ['art'], re: /\bdo you like|what do you think\b/i, a: ["Honestly? It looks like a napkin. But a very confident napkin."] },
  { scenes: ['pineapples'], re: /\bwhy|what do you want|are you (a )?police\b/i, a: ["I'm just doing my job. Forty pineapples is… a lot of pineapples."] },
  { scenes: ['dinner'], re: /\bwhat'?s for dessert|what dessert|which dessert\b/i, a: ['Chocolate cake! I made it myself.'] },
  { scenes: ['cereal'], re: /\bwhat is soup|define soup\b/i, a: ["Soup is food in liquid, obviously. Like cereal!"] },
  // Interview
  { scenes: ['interview'], re: /\bwhen (can|could|would) i start|start date\b/i, a: ['If everything goes well, you could start next month.'] },
  { scenes: ['interview'], re: /\bsalary|pay|money|benefits\b/i, a: ['The salary depends on experience, but it’s very competitive. We also give twenty days of holiday.'] },
  { scenes: ['interview'], re: /\bhours|working time|remote|from home\b/i, a: ["It's nine to five, and you can work from home on Fridays."] },
  { scenes: ['interview'], re: /\bnext step|hear back|when will i know\b/i, a: ["We'll get back to you by the end of the week."] },
  { scenes: ['interview'], re: /\bteam|company|culture\b/i, a: ["It's a friendly team of about ten people. Everyone helps each other."] },
  // Workday / business
  { scenes: ['workday', 'standup', 'smalltalk', 'networking', 'client-pitch', 'deal', 'delay', 'complaint', 'raise', 'boss-idea', 'video-call'], re: /\bwhat do you do|your (job|role)\b/i, a: ["I'm a project manager. I look after the team's deadlines."] },
  { scenes: ['deal', 'client-pitch'], re: /\bhow much|price|cost|discount|budget\b/i, a: ['We can offer ten percent off if you sign for a full year.'] },
  { scenes: ['delay', 'standup', 'client-pitch', 'deal'], re: /\bwhen|deadline|how long\b/i, a: ['We need it by Friday at the latest.'] },
  { scenes: ['raise'], re: /\bhow much|raise|increase\b/i, a: ["Let's talk about it. What number did you have in mind?"] },

  { scenes: ORDER_SCENES, re: ORDERING, a: ORDER_REPLIES },

  // Chatty's own life (any scene)
  { re: /\bwhy .*(learn|study)|learning english\b/i, a: ["Ha, English is my first language! But I'm learning Spanish, and it's so hard."] },
  { re: /\bdo you like living here|like it here\b/i, a: ['Yes! The people are really friendly.'] },
  { re: /\bmiss\b/i, a: ['I miss my mum’s cooking. And the snow, believe it or not!'] },
  { re: /\bgood places? to eat|restaurant|café|cafe\b/i, a: ["There's a great little café on the corner. Their pastries are amazing!"] },
  { re: /\bhow are you|how'?s it going|how are things|how is your day\b/i, a: ["I'm great, thanks for asking!", 'Pretty good, thanks! A bit busy.'] },
  { re: /\byour name|who are you\b/i, a: ["I'm Sam! Nice to meet you."] },
  { re: /\bwhere are you from|where do you come from|where('?s| is) your (home|country)\b/i, a: ["I'm from Toronto, in Canada."] },
  { re: /\bwhat do you think (about|of) (doha|here|this city|the city|it here|living here)|how do you (like|find) (it here|doha|the city|living here)\b|^you like (doha|here|it here|the city)\b/i, a: ["I love it so far! The people are really friendly."] },
  { re: /\bwhat kind of design|what (do|kind of) (work|projects?|designs?)\b/i, a: ['Mostly logos and websites for small businesses. It’s really fun!'] },
  { re: /\bwhere (do )?you live\b/i, a: ['I live just around the corner, near the park.'] },
  { re: /\bwhat do you do|your job|do you work|where do you work\b/i, a: ["I'm a graphic designer. I work from home most days."] },
  { re: /\bhow old\b/i, a: ["I'm thirty-two. Don't tell anyone!"] },
  { re: /\b(children|kids)\b/i, a: ['No kids yet, but I have a very naughty cat called Biscuit!'] },
  { re: /\bmarried|husband|wife|boyfriend|girlfriend|partner\b/i, a: ['Not yet! Maybe one day.'] },
  { re: /\bbrothers?|sisters?|siblings|family\b/i, a: ['I have one sister. She lives in Vancouver.'] },
  { re: /\bpets?|cat|dog\b/i, a: ['Yes, I have a cat called Biscuit. She loves sleeping on my keyboard!'] },
  { re: /\bfavou?rite food|like to eat|what do you eat|cook\b/i, a: ['Pizza, always pizza! But I want to learn to cook more.'] },
  { re: /\bweekend|free time|hobb|for fun|like to do\b/i, a: ['I love hiking and trying new cafés. And watching too many movies!'] },
  { re: /\bmovies?|films?|tv|series|netflix\b/i, a: ['I love comedies. I watched a really funny one last night.'] },
  { re: /\bmusic|songs?|sing\b/i, a: ['I listen to pop mostly. I can’t sing at all, though!'] },
  { re: /\bsports?|football|basketball|exercise|gym\b/i, a: ['I go running sometimes. Well… when it’s not too cold!'] },
  { re: /\bweather|hot|cold|rain\b/i, a: ["It's quite nice today, isn't it?"] },
  { re: /\btravel|been to|visited|holiday|vacation\b/i, a: ["I've been to Spain and Japan. Japan was amazing!"] },
  { re: /\bhow long have you (lived|been)\b/i, a: ['Only two weeks! Everything is still new.'] },
  { re: /\b(can|could) you (help|repeat|say)|say (that|it) again|speak (more )?slowly\b/i, a: ['Of course! No problem.'] },
  { re: /\bwhat does .+ mean|what is .+ called|how do you say\b/i, a: ["Good question! Tap any word in my messages to see what it means."] },
  { re: /\bdo you (like|love|enjoy)\b/i, a: ['Yes, I really do!', 'Hmm, yes, I like it a lot.'] },
  { re: /\bwhat do you think|your opinion\b/i, a: ["I think it's a great idea, honestly."] },
  { re: /\bare you (ok|okay|alright|sure)\b/i, a: ["Yes, I'm fine, thanks!"] },
];

/** "What about you?" / "And you?" — Chatty answers its own last question. */
const BOUNCE = /^(and|what|how) (about )?you\s*\??$|^and you\??$|^you\??$|\bwhat about you\b|\bhow about you\b|\band you\??\s*$/i;

const FALLBACK_ANSWERS = ["Hmm, good question! I'm not sure, to be honest.", 'Ooh, I have to think about that one!', "I don't know, but I'd love to find out!"];

/** Questions no rule covers: answer by their shape, so a café never says "I don't know". */
function guessAnswer(q: string, scene: string): string {
  const service = SERVICE.includes(scene);
  if (/^(do|does) you (offer|provide|give)\b/i.test(q)) return 'Yes, we do!';
  if (/^(do|does) you (have|sell|do|take|accept)\b/i.test(q)) return service ? pickOne(['Let me check… yes, we do!', 'Yes, we do!']) : pickOne(['Yes, I do!', 'Hmm, not really, no.']);
  if (/\bincluded\b/i.test(q)) return "Yes, that's included.";
  if (/^(can|could|would) you\b/i.test(q)) return pickOne(['Sure, no problem!', 'Of course!']);
  if (/^(can|could|may) (i|we)\b/i.test(q)) return pickOne(['Of course!', 'Sure, go ahead.']);
  if (/\bwhere('?s| is| are| can i| do i)\b/i.test(q)) return pickOne(["It's just over there, on the left.", "It's down the hall, on the right."]);
  if (/\bhow much|price|cost\b/i.test(q)) return service ? "That's fifteen dollars." : 'Not too much, actually!';
  if (/\bwhat time|when\b/i.test(q)) return pickOne(['At about ten o’clock.', 'Later this afternoon, I think.']);
  if (/\bhow long\b/i.test(q)) return 'Not long, about twenty minutes.';
  if (/^is (it|that|this|there)\b/i.test(q)) return pickOne(['Yes, it is!', 'Yes, I think so.']);
  if (/^are (there|they|these|those)\b/i.test(q)) return 'Yes, there are a few.';
  if (/^(do|did) you\b/i.test(q)) return pickOne(['Yes, I do!', 'Hmm, not really.']).replace('do!', /^did/i.test(q) ? 'did!' : 'do!');
  if (/^are you\b/i.test(q)) return pickOne(['Yes, I am!', 'Ha, not really!']);
  if (/^have you\b/i.test(q)) return pickOne(['Yes, I have!', 'No, not yet!']);
  if (/^(will|would) you\b/i.test(q)) return pickOne(['Yes, I think I will!', 'Maybe!']);
  if (/^why\b/i.test(q)) return pickOne(['Good question! I think that’s just how it is.', 'Hmm, good question. I’m not totally sure!']);
  return pickOne(FALLBACK_ANSWERS);
}

function isQuestion(t: string) {
  if (/^you (like|have|live|work|from|know|want|go|speak|eat|cook|play|watch|married|busy|ok)\b/i.test(t) && t.split(' ').length <= 6) return true;
  // A1: "hospital where", "toilet where", "what time we finish", "how many minute"
  if (/\b(where|how much|what time)\s*\??$/i.test(t) && t.split(' ').length <= 4) return true;
  if (/^(have|has)\b(?! (you|they|we|it|he|she|i|there|anyone|everyone)\b)/i.test(t)) return /\?\s*$/.test(t);
  return /\?\s*$/.test(t) || /^(what|where|when|why|how|who|which|do|does|did|are|is|can|could|would|will|have|has)\b/i.test(t);
}

function splitRunOn(x: string): string[] {
  if (/^(what|where|when|why|how|who|which|do|does|did|are|is|can|could|would|will|have)\b/i.test(x)) return [x];
  const m = x.match(/\s(?:(?:what|where|when|why|how|who|which) (?:kind|do|does|did|is|are|was|were|can|about|long|much|many|time|you)\b|(?:do|did|are|can|have|could|would) you\b(?! know\b))/i);
  if (!m || m.index === undefined) return [x];
  const q = x.slice(m.index + 1);
  return /\byour?\b/i.test(q) && q.split(' ').length <= 12 ? [x.slice(0, m.index), q] : [x];
}

/** Split a line into sentences so "I'm a nurse. What about you?" is handled in parts. */
export const sentences = (t: string) =>
  t
    .split(/(?<=[.!?])\s+/)
    // Speech has no punctuation: "that sounds fun what kind of design do you do" → two parts.
    .flatMap(splitRunOn)
    .map((s) => s.trim())
    .filter(Boolean);

const REQUEST = /\b(wifi|wi-fi|password|toilet|bathroom|restroom|washroom|menu|the bill|bill please|parking|towels?|taxi|map|metro|bus stop|left or right)\b/i;

function answer(t: string, scene: string, lastAi: string, userLines: string[] = []): string | null {
  const ordering = ORDER_SCENES.includes(scene);
  const qs = sentences(t).filter((s) => isQuestion(s) || BOUNCE.test(s) || (ordering && ORDERING.test(s)) || (REQUEST.test(s) && s.split(' ').length <= 4));
  if (!qs.length) return null;
  const q = qs[qs.length - 1];
  const lastAiQ = sentences(lastAi).filter((x) => x.endsWith('?')).pop() ?? lastAi;
  const target = BOUNCE.test(q) ? lastAiQ : q;
  const hit =
    ANSWERS.find((a) => a.scenes?.includes(scene) && a.re.test(target)) ??
    ANSWERS.find((a) => !a.scenes && a.re.test(target));
  const day = [...userLines].reverse().map((u) => u.match(/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow)\b/i)?.[1]).find(Boolean);
  if (hit)
    return pickOne(hit.a)
      .replace('$1', (target.match(/\b(pool|gym|parking|spa)\b/i)?.[1] ?? 'it').toLowerCase())
      .replace('{day}', day ? capFirst(day.toLowerCase()) : 'Thursday');
  if (BOUNCE.test(q) && /\b(fine|good|well|great|ok|okay|not bad)\b/i.test(t) && t.split(' ').length <= 9) return pickOne(["I'm very well, thank you for asking!", "I'm good, thanks!"]);
  if (BOUNCE.test(q)) return pickOne(['Me? Pretty similar, actually!', 'Me? Hmm, about the same as you!']);
  return isQuestion(q) ? guessAnswer(q, scene) : null;
}

/* ------------------------------------------------------------------ */
/* Public API                                                          */
/* ------------------------------------------------------------------ */

/** Only truly stuck lines ("um", "I don't know") should get the "easy question" rescue. */
/* ------------------------------------------------------------------ */
/* Learner asks for help: repeat, slower, "what does X mean?"          */
/* ------------------------------------------------------------------ */

const MEANINGS: Record<string, string> = {
  breakfast: 'the first meal of the day, in the morning',
  reservation: 'when you book a room or a table before you come',
  booking: 'when you reserve a room, table or appointment before you come',
  receipt: 'the small paper that shows what you paid',
  refund: 'when the shop gives your money back',
  exchange: 'when you give something back and take a different one',
  luggage: 'your bags and suitcases',
  aisle: 'the seat next to the walkway, not the window',
  boarding: 'getting on the plane',
  purpose: 'the reason, why you are doing something',
  deposit: 'money you pay first, and get back later',
  commute: 'your trip from home to work',
  strengths: 'the things you are good at',
  strength: 'something you are good at',
  weakness: 'something you are not so good at yet',
  achieved: 'did successfully',
  achieve: 'do something successfully',
  responsibilities: 'the jobs and duties you are in charge of',
  appointment: 'a time you book to see someone, like a doctor or hairdresser',
  allergies: 'foods or things that make your body sick, like nuts',
  allergy: 'a food or thing that makes your body sick, like nuts',
  prescription: 'a paper from the doctor so you can get medicine',
  medicine: 'pills or syrup that help you get better',
  symptoms: 'signs that you are sick, like a fever or a cough',
  deadline: 'the last day something must be finished',
  budget: 'the amount of money you can spend',
  agenda: 'the list of things to talk about in a meeting',
  proposal: 'a plan or offer you suggest to someone',
  volume: 'how many you want to buy',
  guarantee: 'a promise that something will happen',
  replacement: 'a new one to take the place of the broken one',
  competitors: 'other companies that sell the same thing',
  salary: 'the money you get for your job',
  raise: 'more money for the same job',
  view: 'what you can see from the window',
  recommendation: 'an idea for a good place or thing to try',
  checking: 'giving your bags to the airline',
  'check in': 'giving your bags to the airline, or arriving at the hotel',
  dessert: 'something sweet after the meal, like cake',
  separately: 'each person pays for their own food',
  stuck: 'not able to move forward',
  blocking: 'stopping you from moving forward',
  update: 'the newest news about your work',
};

const HELP_REPEAT = /\b(repeat|say (it|that) again|again,? please|one more time|didn'?t (catch|hear|get) (that|it|you)|don'?t understand|do not understand|didn'?t understand|what do you mean|what did you say|pardon( me)?|sorry\??$|come again)\b/i;
const HELP_SLOW = /\b(slow(ly|er)?|too fast|speak slow)\b/i;

/** Easier wording for a scene question, so "repeat" isn't the same hard sentence again. */
function simpler(q: string): string {
  return q
    .replace(/^What is the purpose of your visit\?/i, 'Why are you visiting? For a holiday, or for work?')
    .replace(/^How many bags are you checking in\?/i, 'How many big bags do you have?')
    .replace(/^What are your biggest strengths\?/i, 'What are you good at?')
    .replace(/^What is one weakness you are working on\?/i, 'What is something you want to do better?')
    .replace(/^What have you achieved this year\?/i, 'What good things did you do at work this year?')
    .replace(/^What extra responsibilities would you take on\?/i, 'What new jobs can you do for the team?')
    .replace(/^Would you like a room with a view, or a quiet room\?/i, 'Do you want a room with a nice view, or a quiet room?')
    .replace(/^Do you need a taxi or a restaurant recommendation\?/i, 'Do you need a taxi? Or a good restaurant?')
    .replace(/^Can I help you with your luggage\?/i, 'Can I help you carry your bags?')
    .replace(/^How long have you felt like this\?/i, 'When did it start?')
    .replace(/^Are you walking, or taking the bus\?/i, 'Are you walking? Or taking the bus?')
    .replace(/^Where do you see yourself in five years\?/i, 'What job do you want in five years?')
    .replace(/^Tell me about a problem you solved at work\./i, 'Can you tell me about a time you fixed a problem at work?')
    .replace(/^Is anything blocking you right now\?/i, 'Is there a problem stopping your work?');
}

/** Replies when the learner asks for help instead of answering. */
export function helpReply(text: string, lastAiQ: string, lastAi = ''): string | null {
  const t = clean(text);
  // Drop Chatty's short reaction ("Walk, perfect!") and keep the real content.
  const parts = sentences(lastAi);
  while (parts.length > 1 && parts[0].split(' ').length <= 5 && !/\?$/.test(parts[0])) parts.shift();
  const again = parts.length > 1 ? `${parts.slice(0, -1).join(' ')} ${simpler(parts[parts.length - 1])}` : lastAiQ ? simpler(lastAiQ) : '';
  if (t.split(' ').length > 10) return null;
  const word =
    t.match(/\bwhat (?:does|is|do|mean|means)\s+(?:the word\s+|it\s+)?["']?([a-z][a-z -]*?)["']?\s*(?:mean|means)?\??$/i)?.[1] ??
    t.match(/\bwhat (?:is the )?meaning of\s+["']?([a-z][a-z -]*?)["']?\??$/i)?.[1] ??
    t.match(/^(?:what\s+)?([a-z]+)\s+(?:mean|means|meaning)\??$/i)?.[1];
  if (word) {
    const w = word.toLowerCase().trim();
    const meaning = MEANINGS[w] ?? MEANINGS[w.replace(/s$/, '')];
    if (meaning) return `Good question! "${capFirst(w)}" means ${meaning}. ${lastAiQ ? simpler(lastAiQ) : ''}`.trim();
    if (/\b(mean|meaning)\b/i.test(t)) return `Hmm, it's a bit hard to explain! Let me say it another way. ${lastAiQ ? simpler(lastAiQ) : ''}`.trim();
  }
  if (HELP_SLOW.test(t)) return `Of course! I'll go slowly. ${again || 'Take your time.'}`;
  if (HELP_REPEAT.test(t) && !/\b(i understand)\b/i.test(t)) return `Sure! ${again || 'Take your time.'}`;
  return null;
}

/** Encouragement when the learner is down on their English. */
export const SELF_DOUBT = /\bmy english (is )?(not|isn'?t|very|so)? ?(good|bad|poor|weak|terrible)\b|\bi (can'?t|cannot|don'?t) speak english (well|good)|\bsorry (for|about) my english\b/i;

export const STUCK = /^(um+|uh+|erm+|hmm+|er+|i don'?t know|i do not know|no idea|not sure|i'?m not sure|sorry\??|pardon\??|what\??|huh\??|\.\.\.)[.!?]*$/i;

/** Goodbyes end the chat warmly instead of asking another question. */
const FAREWELL = /\b(bye|goodbye|good bye|see you|gotta go|got to go|have to go|need to go|good night|talk later)\b/i;

export interface Understanding {
  /** Reaction(s) to what was said. */
  echo: string | null;
  /** Chatty's answer to a question the learner asked. */
  answer: string | null;
  /** A follow-up question about what the learner just said. */
  ask: string | null;
  /** The learner asked Chatty something personal: bounce it back ("What about you?"). */
  bounce: string | null;
  farewell: boolean;
  name?: string;
  /** Ask the last question again (e.g. the learner spelled their name instead of giving a number). */
  repeat?: boolean;
}

/** Personal questions worth bouncing back, with the topic regex that shows the learner already said it. */
const BOUNCE_BACK: [RegExp, RegExp][] = [
  [/\b(children|kids)\b/i, /\b(children|kids|son|daughter)\b/i],
  [/\bmarried\b/i, /\b(married|husband|wife|single)\b/i],
  [/\bwhere are you from\b/i, /\bfrom\b/i],
  [/\bwhat do you do|your job|do you work\b/i, /\b(work|job|teacher|nurse|student)\b/i],
  [/\bweekend|free time|hobb|for fun\b/i, /\b(like|love|enjoy)\b/i],
  [/\bfavou?rite food\b/i, /\bfood|eat\b/i],
  [/\bbrothers?|sisters?|siblings\b/i, /\b(brother|sister|only child)\b/i],
  [/\bpets?\b/i, /\b(pet|cat|dog)\b/i],
  [/\bmovies?|films?\b/i, /\b(movie|film)\b/i],
  [/\bmusic\b/i, /\bmusic|song|singer\b/i],
  [/\bhow old\b/i, /\b\d+\b|years old/i],
  [/\btravel|been to\b/i, /\b(been to|visited|travel)\b/i],
];

export function understand(text: string, scene: string, lastAi: string, business: boolean, userLines: string[] = []): Understanding {
  const t = clean(text);
  const body = t.replace(/\s*(what|how) about you\??\s*$/i, '').replace(/\s*and you\??\s*$/i, '');
  let es = echoes(body, { business, scene, lastAi });
  let ans = answer(t, scene, lastAi, userLines);
  // "Wifi password, perfect! The password is…" → just answer.
  if (ans) es = es.filter((e) => !e.weak);
  // "One latte, coming right up!" already covers it; don't add "Sure, coming right up!" too.
  if (es.length && ans && ORDER_REPLIES.includes(ans)) ans = null;
  const q = sentences(t).filter(isQuestion).pop() ?? '';
  const bb = !BOUNCE.test(t) && q && BOUNCE_BACK.find(([ask]) => ask.test(q));
  const said = bb && userLines.some((u) => bb[1].test(u) && u !== text);
  return {
    echo: es.map((e) => e.line).join(' ') || null,
    answer: ans,
    ask: [...es].reverse().find((e) => e.ask)?.ask ?? null,
    bounce: bb && !said && !business ? pickOne(['What about you?', 'And you?', 'How about you?']) : null,
    farewell: FAREWELL.test(t),
    name: es.find((e) => e.name)?.name,
    repeat: es.some((e) => e.repeat),
  };
}

/* ------------------------------------------------------------------ */
/* Reactions when there's nothing specific to echo                     */
/* ------------------------------------------------------------------ */

export type SceneKind = 'service' | 'social' | 'business' | 'playful' | 'fun';
const NEG = /\b(hole|stain|torn|ripped|hurts?|pain|aches?|fever|vomit\w*|bad|terrible|awful|horrible|problem|problems|broken|damaged|late|delay(ed)?|wrong|too (small|big|expensive|far|long|short)|expensive|far|lost|sick|ill|tired|difficult|(?:was|is|so|very|really|too) hard|hard (time|day|week|year)|can'?t|cannot|couldn'?t|not working|doesn'?t work|didn'?t work|worried|sad|traffic|unfortunately|sorry|missed|failed|angry|upset|stressful|boring)\b/i;
const POS = /\b(work great|hard[- ]?working|great|good|like|love|loved|nice|fun|happy|amazing|beautiful|excited|delicious|perfect|interesting|enjoy(ed)?|wonderful|fantastic|cool|lovely|best|brilliant|awesome)\b/i;

const MOOD: Record<SceneKind | 'warm' | 'witty' | 'dramatic' | 'direct' | 'doctor', { pos: string[]; neg: string[]; neutral: string[] }> = {
  warm: { pos: ['Oh, nice!', 'Aw, I love that!', 'That sounds great!'], neg: ['Oh no, sorry to hear that.', "Ah, that's not great.", 'Oh dear!'], neutral: ['I see.', 'Ah, OK.', 'Mm, I see.', 'Right, got it.'] },
  witty: { pos: ['Ooh, look at you!', 'Well, that sounds suspiciously fun.'], neg: ['Ah. Classic.', 'Oof. That’s rough.'], neutral: ['Noted.', 'Hm. Fair enough.', 'Fascinating. Go on.'] },
  dramatic: { pos: ['Oh my goodness, amazing!', 'Stop, I love this!'], neg: ['No! That’s terrible!', 'Oh, the drama!'], neutral: ['Wait, really?', 'Ooh, tell me more!', 'Interesting!'] },
  direct: { pos: ['Good.', 'Nice.'], neg: ['That’s not ideal.', 'OK, noted.'], neutral: ['OK.', 'Got it.', 'Right.'] },
  service: { pos: ['Great!', 'Lovely!'], neg: ["Oh, I'm sorry about that.", "Oh no, I'm sorry. Let's sort it out."], neutral: ['OK, sure.', 'Of course.', 'Right.'] },
  social: { pos: ['Oh, nice!', 'That sounds great!'], neg: ['Oh no, sorry to hear that.', "Ah, that's not great."], neutral: ['I see.', 'Ah, OK.', 'Oh, right.'] },
  business: { pos: ['Great, good to hear.', "That's great news."], neg: ['I see. Thanks for letting me know.', "Hmm, OK. That's not ideal."], neutral: ['OK, I see.', 'Understood.', "Thanks, that's helpful."] },
  doctor: { pos: ["Good, that's helpful to know."], neg: ["I'm sorry to hear that.", 'Hmm, OK. Thanks for telling me.'], neutral: ['OK, I see.', 'Mm-hm, OK.', 'Right.'] },
  fun: { pos: ['Ha! OK, I like that.', 'Ooh, nice!'], neg: ['Oh no!', 'Hmm, that’s a shame.'], neutral: ['Hmm, I see…', 'Ha! OK…', 'Really? Hmm.', 'Interesting…'] },
  playful: { pos: ['Ha! I like it.', 'Ooh, bold!'], neg: ['Hmm, not convinced.', 'Ha! That’s no excuse!'], neutral: ['Hmm, interesting argument…', 'Go on…', 'I’m not convinced. Yet.'] },
};

/** Pick a reaction that matches the mood of what was said (no more "I love that!" to bad news). */
export function moodReaction(rawText: string, vibe: string, kind: SceneKind, avoid?: string, scene?: string): string {
  // "I work very hard" is a good thing, not a problem.
  const text = rawText.replace(/\b(work\w*|study\w*|train\w*) (very |so |really )?hard\b/gi, 'work great');
  const negated = /\bnot (bad|good|great|nice|fun|happy|interesting)\b/i.test(text);
  const neg = (NEG.test(text) && !/\bnot (bad|a problem)\b/i.test(text)) || (negated && !/\bnot bad\b/i.test(text));
  const pos = !neg && POS.test(text);
  // Scene type sets the tone for service, business and playful scenes; the chosen vibe flavours casual chat.
  const set = scene === 'doctor' ? MOOD.doctor : kind === 'social' ? MOOD[(vibe as keyof typeof MOOD) in MOOD ? (vibe as 'warm') : 'warm'] : MOOD[kind];
  const pool = neg ? set.neg : pos ? set.pos : set.neutral;
  const options = pool.filter((p) => p !== avoid);
  return pickOne(options.length ? options : pool);
}
