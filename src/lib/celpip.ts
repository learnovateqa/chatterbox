/**
 * Speaking-test practice in the style of the CELPIP-General Speaking test:
 * 8 task types, prep time, a speaking timer, and feedback.
 * All prompts and sample answers here are original practice material
 * (not official test content). Not affiliated with CELPIP or Paragon.
 */
import { EN_RULES } from '../ai/offlineEnglish';

export interface SceneItem {
  emoji: string;
  word: string;
}

export interface TestPrompt {
  id: string;
  text: string;
  /** Tasks 3, 4 and 8: a picture made of labelled emoji. */
  scene?: SceneItem[];
  /** Task 5 and 6: two options to choose from. */
  options?: { title: string; points: string[] }[];
  sample: string;
}

export interface TestTask {
  n: number;
  title: string;
  emoji: string;
  prepSec: number;
  speakSec: number;
  how: string;
  checks: { label: string; re: RegExp }[];
  prompts: TestPrompt[];
}

const PARK: SceneItem[] = [
  { emoji: '🌳', word: 'trees' }, { emoji: '☀️', word: 'sunny sky' }, { emoji: '🧺', word: 'picnic basket' }, { emoji: '👨‍👩‍👧', word: 'family on a blanket' },
  { emoji: '🐕', word: 'dog chasing a ball' }, { emoji: '🍦', word: 'ice-cream cart' }, { emoji: '🚲', word: 'boy on a bike' }, { emoji: '🪁', word: 'kite stuck in a tree' },
  { emoji: '👵', word: 'woman feeding ducks' }, { emoji: '🦆', word: 'ducks on a pond' }, { emoji: '⛅', word: 'dark cloud coming' }, { emoji: '📸', word: 'man taking photos' },
];
const KITCHEN: SceneItem[] = [
  { emoji: '🎂', word: 'birthday cake' }, { emoji: '🎈', word: 'balloons' }, { emoji: '👩‍🍳', word: 'mother cooking' }, { emoji: '🍝', word: 'pot of pasta' },
  { emoji: '🔥', word: 'pan starting to smoke' }, { emoji: '🐈', word: 'cat on the counter' }, { emoji: '🥛', word: 'spilled milk' }, { emoji: '👧', word: 'girl hanging a banner' },
  { emoji: '🚪', word: 'guests at the door' }, { emoji: '📱', word: 'phone ringing' }, { emoji: '🕖', word: 'clock: 7 o’clock' }, { emoji: '🍽️', word: 'table half set' },
];

const linkers = /\b(first(ly)?|second(ly)?|also|in addition|moreover|however|on the other hand|for example|for instance|because|so|therefore|finally|in conclusion|overall|while|whereas|although)\b/i;

export const TASKS: TestTask[] = [
  {
    n: 1, title: 'Giving advice', emoji: '💡', prepSec: 30, speakSec: 90,
    how: 'Give clear, friendly advice. Say what they should do and why, with an example.',
    checks: [
      { label: 'Gave advice ("you should…", "I suggest…")', re: /\b(you should|you could|i (would )?suggest|i recommend|why don'?t you|if i were you|you might want to|try to)\b/i },
      { label: 'Gave a reason ("because…")', re: /\b(because|since|so that|that way)\b/i },
      { label: 'Gave an example or detail', re: /\b(for example|for instance|like|such as)\b/i },
      { label: 'Used linking words (first, also, finally)', re: linkers },
    ],
    prompts: [
      { id: '1a', text: 'Your friend has just moved to a new city for work and feels lonely. Give your friend advice on how to meet new people.', sample: "I know moving is hard, so here's my advice. First, I think you should join a club or a class, like a gym, a cooking class or a sports team. That way, you see the same people every week, and it's easy to start talking. Also, you could use your workplace. Ask a co-worker to have lunch with you, or go to after-work events, even if you feel shy. Another idea is volunteering. For example, many community centres need helpers on weekends, and the people there are usually very friendly. Finally, be patient with yourself. Making real friends takes a few months, so don't give up. You'll feel at home soon!" },
      { id: '1b', text: 'A family member wants to save money for a trip next year, but always spends too much. Give them advice on how to save.', sample: "I think saving for a trip is a great goal, and I have a few suggestions. First, you should make a simple budget. Write down how much you earn and what you spend every month, so you can see where the money goes. Second, I suggest opening a separate savings account just for the trip. Every payday, move a fixed amount, maybe one hundred dollars, into that account before you spend anything. Also, try to cut small daily costs. For example, make coffee at home instead of buying it every morning. That alone can save a lot. Finally, put a picture of your dream destination on the fridge. It will remind you why you're saving!" },
    ],
  },
  {
    n: 2, title: 'Talking about a personal experience', emoji: '🗓️', prepSec: 30, speakSec: 60,
    how: 'Tell a short story: when and where, what happened, and how you felt. Use the past tense.',
    checks: [
      { label: 'Said when or where it happened', re: /\b(last (year|month|week|summer|winter)|\d+ (years?|months?) ago|when i was|in \d{4}|one day|once)\b/i },
      { label: 'Used the past tense', re: /\b(was|were|went|had|did|saw|felt|made|took|got|decided|started|\w+ed)\b/i },
      { label: 'Said how you felt', re: /\b(felt|feel|happy|nervous|proud|scared|excited|surprised|relieved|sad|amazing|stressful)\b/i },
      { label: 'Used time words (then, after that, finally)', re: /\b(then|after that|later|finally|at first|in the end|suddenly)\b/i },
    ],
    prompts: [
      { id: '2a', text: 'Talk about a time when you helped someone. What happened, and how did you feel?', sample: "About two years ago, I helped an elderly neighbour during a big snowstorm. Her power went out, and she lived alone, so I was worried about her. I knocked on her door and found her sitting in the cold, wearing two jackets. First, I brought her some hot tea and extra blankets. Then I called her son, and after that, I helped her pack a small bag so she could stay at my place for the night. She was very thankful, and she told me stories about her life all evening. In the end, I felt really proud and happy. Now we have dinner together every month." },
      { id: '2b', text: 'Describe a time when something did not go as planned. What happened, and what did you do?', sample: "Last summer, I planned a surprise birthday picnic for my best friend. I booked a spot in the park and ordered a big cake. But on the morning of the party, it suddenly started raining very hard. At first, I panicked, because twenty people were coming. Then I had an idea. I called a small café near the park and asked if we could use their back room. They said yes! After that, I sent a quick message to all the guests with the new address. In the end, the party was even better than the picnic, because it was warm and cozy. I learned that a calm plan B can save the day." },
    ],
  },
  {
    n: 3, title: 'Describing a scene', emoji: '🖼️', prepSec: 30, speakSec: 60,
    how: 'Describe the picture to someone who can’t see it: where things are, who is doing what, and the mood.',
    checks: [
      { label: 'Said where things are (on the left, in the middle…)', re: /\b(on the (left|right)|in the (middle|centre|center|background|foreground|corner)|at the (top|bottom|back|front)|next to|behind|in front of|near)\b/i },
      { label: 'Described actions ("is …ing")', re: /\b(is|are) \w+ing\b/i },
      { label: 'Described at least 4 things', re: /./ },
      { label: 'Described the mood or weather', re: /\b(sunny|cloudy|busy|happy|relaxed|peaceful|chaotic|cheerful|warm|stressful|fun)\b/i },
    ],
    prompts: [
      { id: '3a', text: 'Describe this park scene to a friend who cannot see it.', scene: PARK, sample: "This picture shows a busy park on a sunny afternoon. In the middle, a family is sitting on a blanket and having a picnic, with a basket of food next to them. On the left, a dog is chasing a ball, and a boy is riding his bike on the path. At the back, there's a pond with some ducks, and an older woman is feeding them bread. Near the trees, there's an ice-cream cart, and a man is taking photos. Oh, and there's a kite stuck in one of the trees! Everyone looks relaxed and happy, but in the corner of the sky, a dark cloud is coming." },
      { id: '3b', text: 'Describe this kitchen scene to a friend who cannot see it.', scene: KITCHEN, sample: "In this picture, a family is getting ready for a birthday party in their kitchen. There are colourful balloons everywhere, and a big birthday cake is on the counter. In the middle, a mother is cooking a large pot of pasta, but the pan next to it is starting to smoke. On the right, a young girl is hanging a banner on the wall. A cat is sitting on the counter, and some milk has spilled on the floor. The clock shows seven o'clock, the table is only half set, and the guests are already at the door! It looks a little chaotic and stressful, but also exciting." },
    ],
  },
  {
    n: 4, title: 'Making predictions', emoji: '🔮', prepSec: 30, speakSec: 60,
    how: 'Look at the same picture and say what will probably happen next. Use will, going to, might.',
    checks: [
      { label: 'Used future forms (will, going to)', re: /\b(will|'ll|going to|gonna)\b/i },
      { label: 'Showed how sure you are (probably, might, maybe)', re: /\b(probably|might|may|maybe|perhaps|i think|i guess|likely|could)\b/i },
      { label: 'Made at least 3 predictions', re: /./ },
      { label: 'Gave reasons ("because…")', re: /\b(because|since|so)\b/i },
    ],
    prompts: [
      { id: '4a', text: 'Look at the park scene again. What do you think will happen next?', scene: PARK, sample: "I think in a few minutes, the weather is going to change, because there's a dark cloud coming. The family will probably pack up their picnic quickly and run to their car. The dog might catch the ball and bring it back to the boy on the bike. I also think the man with the camera will try to help get the kite out of the tree, maybe with a long stick. The ice-cream seller will probably close his cart when it starts raining. And the ducks? They'll be very happy, because they love the rain!" },
      { id: '4b', text: 'Look at the kitchen scene again. What do you think will happen next?', scene: KITCHEN, sample: "I think something is going to go wrong very soon, because the pan is starting to smoke. The smoke alarm will probably go off, and the mother will run to turn off the stove. Meanwhile, the cat might jump down and walk through the spilled milk, leaving little footprints everywhere. The guests will come in and maybe help set the table. I think the girl will finish the banner, and in the end, everyone will laugh about the chaos and enjoy the birthday cake together." },
    ],
  },
  {
    n: 5, title: 'Comparing and persuading', emoji: '⚖️', prepSec: 60, speakSec: 60,
    how: 'Choose one option. Compare it with the other one and persuade your family member that yours is better.',
    checks: [
      { label: 'Made a clear choice ("I think we should choose…")', re: /\b(i (think|believe) we should|i prefer|i'?d (choose|pick|go with)|option|the first|the second|better choice)\b/i },
      { label: 'Compared ("cheaper than", "more… than")', re: /\b(\w+er than|more \w+ than|less \w+ than|whereas|while|compared to|on the other hand|but)\b/i },
      { label: 'Gave at least 2 reasons', re: /\b(because|also|another|second|in addition|plus)\b/i },
      { label: 'Persuaded politely ("I know you…, but…")', re: /\b(i know|i understand|i see|you might think|trust me|don'?t you think)\b/i },
    ],
    prompts: [
      {
        id: '5a', text: 'Your family is buying a car. You found two options. Choose one and persuade your partner, who prefers the other one.',
        options: [
          { title: '🚙 Family SUV', points: ['$32,000', 'Seats 7 people', 'Uses more gas', 'Lots of space for trips'] },
          { title: '🚗 Small hybrid car', points: ['$26,000', 'Seats 5 people', 'Very low gas costs', 'Easy to park downtown'] },
        ],
        sample: "I know you like the SUV because it's big, but I really think the hybrid is the better choice for us. First, it's six thousand dollars cheaper, and we can use that money for a family holiday. Second, the hybrid uses much less gas than the SUV, so we'll save money every single month, especially with gas prices so high. Also, we live downtown, and parking a big SUV is a nightmare there, while the small car is easy to park. I understand we need space for trips, but we only take a long trip once or twice a year, and we can rent a bigger car for that. Don't you think that makes more sense?",
      },
      {
        id: '5b', text: 'You are choosing a place for a family weekend. Choose one and persuade your brother, who prefers the other one.',
        options: [
          { title: '🏕️ Lake cabin', points: ['$180 for 2 nights', '2-hour drive', 'Swimming and hiking', 'No Wi-Fi'] },
          { title: '🏨 City hotel', points: ['$320 for 2 nights', '20-minute drive', 'Museums and restaurants', 'Pool and Wi-Fi'] },
        ],
        sample: "I know you love the city, but I think the lake cabin would be a better weekend for the whole family. First of all, it's much cheaper: only one hundred and eighty dollars, compared to over three hundred for the hotel. Second, we live in the city all week, so a change of scenery would be really relaxing. The kids can swim and hike instead of sitting in a hotel room. I understand the drive is longer, but two hours isn't bad, and we can play games in the car. And no Wi-Fi is actually a good thing! We'll finally spend real time together. Trust me, everyone will love it.",
      },
    ],
  },
  {
    n: 6, title: 'Dealing with a difficult situation', emoji: '🤝', prepSec: 60, speakSec: 60,
    how: 'Choose who to talk to. Speak to them directly: explain the problem politely and suggest a solution.',
    checks: [
      { label: 'Spoke directly to the person ("Hi Sam, …")', re: /\b(hi|hello|hey|dear)\b|\byou\b/i },
      { label: 'Explained the situation politely', re: /\b(i'?m (really |so )?sorry|unfortunately|i understand|i know|i hope you understand|i feel bad)\b/i },
      { label: 'Suggested a solution', re: /\b(how about|what if|maybe we could|could we|i can|instead|why don'?t we|would it be possible)\b/i },
      { label: 'Ended in a friendly way', re: /\b(thank you|thanks|i hope|let me know|i really appreciate|see you)\b/i },
    ],
    prompts: [
      {
        id: '6a', text: 'You promised to help your friend move house this Saturday. But your boss just asked you to work that day for an important client. Choose ONE: talk to your friend, OR talk to your boss.',
        options: [
          { title: '🧑 Talk to your friend', points: ['Explain you have to work', 'Suggest another way to help'] },
          { title: '👔 Talk to your boss', points: ['Explain your promise', 'Suggest another solution for the client'] },
        ],
        sample: "Hi Sam, I'm really sorry, but I have some bad news about Saturday. My boss just asked me to work that day, because an important client is coming, and I can't say no this time. I feel terrible, because I promised to help you move. But I have a few ideas. How about I come on Friday evening after work and help you pack all the boxes? Also, my cousin has a big van, and I already asked him, and he's free on Saturday. And on Sunday, I can come over and help you unpack and put the furniture together. I hope you understand. Thanks for being such a great friend!",
      },
      {
        id: '6b', text: 'Your neighbour plays loud music late every night, and you have an early job. You also know your roommate sometimes invites the neighbour over. Choose ONE: talk to your neighbour, OR talk to your roommate.',
        options: [
          { title: '🎵 Talk to your neighbour', points: ['Explain the problem kindly', 'Suggest quiet hours'] },
          { title: '🛋️ Talk to your roommate', points: ['Ask for help', 'Suggest a plan together'] },
        ],
        sample: "Hi, I'm Maria from next door. Sorry to bother you, and I hope this isn't awkward. I really like that you enjoy music, but I start work at six in the morning, and the music late at night keeps me awake. I've been very tired at work lately. I was wondering, would it be possible to turn it down after ten o'clock on weekdays? On Fridays and Saturdays it's no problem at all. Or maybe you could use headphones late at night? I'd really appreciate it. Thanks for understanding, and please let me know if anything from our side ever bothers you too.",
      },
    ],
  },
  {
    n: 7, title: 'Expressing opinions', emoji: '🗣️', prepSec: 30, speakSec: 90,
    how: 'Say if you agree or disagree, give 2–3 reasons with examples, and finish with a short conclusion.',
    checks: [
      { label: 'Gave a clear opinion ("In my opinion…")', re: /\b(in my opinion|i (strongly )?(think|believe|agree|disagree|feel)|personally|from my point of view)\b/i },
      { label: 'Gave at least 2 reasons', re: /\b(first(ly)?|second(ly)?|also|another reason|in addition|moreover)\b/i },
      { label: 'Gave an example', re: /\b(for example|for instance|such as|like when)\b/i },
      { label: 'Finished with a conclusion', re: /\b(in conclusion|overall|to sum up|that'?s why|so i (think|believe)|for these reasons)\b/i },
    ],
    prompts: [
      { id: '7a', text: 'Some people think children should not have smartphones until they are 14. Do you agree or disagree? Explain why.', sample: "In my opinion, I mostly agree that children shouldn't have their own smartphones before the age of fourteen. First, smartphones can be very addictive. For example, my nephew is ten, and when he has a phone, he plays games for hours instead of going outside or reading. Second, there are real dangers online, like strangers and bullying on social media, and young children don't always know how to protect themselves. However, I understand that parents want to contact their kids. A simple phone for calls and texts is a good solution. So, for these reasons, I believe children should wait, and spend their early years playing, moving and talking face to face." },
      { id: '7b', text: 'Some people say working from home is better than working in an office. What is your opinion?', sample: "Personally, I think working from home is better for most people, but not for everyone. First, it saves a lot of time. For example, I used to spend over an hour a day in traffic, and now I use that time to exercise or cook healthy meals. Second, many people can focus better at home, without noisy co-workers and long meetings. In addition, companies can save money on office space. On the other hand, some people feel lonely at home, and new employees learn faster in the office. That's why I believe the best option is a mix, maybe three days at home and two in the office. Overall, flexibility makes workers happier and more productive." },
    ],
  },
  {
    n: 8, title: 'Describing an unusual situation', emoji: '🦄', prepSec: 30, speakSec: 60,
    how: 'You are on the phone. Describe the strange thing in the picture so clearly that the other person can picture it, and say why it matters.',
    checks: [
      { label: 'Described shape, size or colour', re: /\b(round|square|long|short|tall|tiny|huge|big|small|bright|red|blue|green|yellow|pink|purple|orange|black|white|shaped|size|colou?r)\b/i },
      { label: 'Compared it to something ("it looks like…")', re: /\b(looks like|like a|similar to|kind of like|as big as|the size of)\b/i },
      { label: 'Said what it does or why it matters', re: /\b(you can|it can|it'?s for|used for|so that|because|perfect for)\b/i },
      { label: 'Spoke to the listener ("you\'ll see…")', re: /\byou\b/i },
    ],
    prompts: [
      {
        id: '8a', text: 'You see a very unusual chair in a store and call your friend, who is looking for one. Describe it and explain why your friend might like it.',
        scene: [{ emoji: '🪑', word: 'chair shaped like a giant hand' }, { emoji: '🟣', word: 'bright purple' }, { emoji: '🛞', word: 'small wheels' }, { emoji: '🔌', word: 'built-in phone charger' }, { emoji: '🏷️', word: 'price: $150' }],
        sample: "Hi! You won't believe what I just found. You know you need a new chair for your office? Well, this one is so unusual. It's shaped like a giant hand, so you sit in the palm, and the fingers are the back of the chair. It's bright purple, kind of like a grape, and it has small wheels, so you can move it around easily. The best part is that it has a phone charger built into the arm, so you can charge your phone while you work. It's only one hundred and fifty dollars. I think it's perfect for you, because you love fun, colourful things. Should I take a photo?",
      },
      {
        id: '8b', text: 'You see an unusual umbrella at a market and call your sister, who walks to work every day. Describe it and say why she might want it.',
        scene: [{ emoji: '☂️', word: 'clear bubble umbrella' }, { emoji: '💡', word: 'lights inside' }, { emoji: '🎒', word: 'straps like a backpack' }, { emoji: '🌈', word: 'rainbow edge' }, { emoji: '🏷️', word: 'price: $40' }],
        sample: "Hey, I'm at the market and I found the perfect thing for you! It's an umbrella, but it's really unusual. It's clear, like a big bubble, and it comes down over your head and shoulders, so you stay completely dry. Around the bottom, there's a rainbow-coloured edge, and inside there are tiny lights, so drivers can see you when it's dark. And you don't even have to hold it, because it has straps like a backpack, so your hands are free for your coffee. It's forty dollars. Since you walk to work every day, I think you'd love it. Do you want me to buy one?",
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Feedback                                                            */
/* ------------------------------------------------------------------ */

export interface TestFeedback {
  words: number;
  wpm: number;
  fillers: number;
  linking: string[];
  checks: { label: string; ok: boolean }[];
  fixes: { original: string; upgrade: string; why: string }[];
  tips: string[];
}

const FILLER = /\b(um+|uh+|er+|erm+|hmm+|you know|i mean)\b/gi;

export function analyse(task: TestTask, text: string, speakMs: number): TestFeedback {
  const t = text.trim();
  const words = t ? t.split(/\s+/).length : 0;
  const minutes = Math.max(speakMs, 10_000) / 60_000;
  // Under 20 seconds the speed isn't meaningful.
  const wpm = speakMs < 20_000 ? 0 : Math.round(words / minutes);
  const fillers = (t.match(FILLER) ?? []).length;
  const linking = [...new Set((t.match(new RegExp(linkers.source, 'gi')) ?? []).map((w) => w.toLowerCase()))];
  const sentencesN = t.split(/\b(and then|then|but|so|because|also)\b|[.!?]/i).filter((s) => s && s.trim().split(' ').length > 3).length;
  const checks = task.checks.map((c) => {
    if (/at least 4 things|at least 3 predictions/.test(c.label)) return { label: c.label, ok: sentencesN >= (c.label.includes('4') ? 4 : 3) };
    if (/at least 2 reasons/.test(c.label)) return { label: c.label, ok: (t.match(new RegExp(c.re.source, 'gi')) ?? []).length >= 2 || (t.match(/\bbecause\b/gi) ?? []).length >= 2 };
    return { label: c.label, ok: c.re.test(t) };
  });
  const fixes: TestFeedback['fixes'] = [];
  for (const s of t.split(/(?<=[.!?])\s+|\s+(?=\b(?:and|but|so|because)\b)/i)) {
    for (const r of EN_RULES) {
      const m = s.match(r.re);
      if (m && !fixes.some((f) => f.original === m[0].trim())) {
        fixes.push({ original: m[0].trim(), upgrade: r.upgrade(m).trim(), why: r.why });
        break;
      }
    }
    if (fixes.length >= 4) break;
  }
  const target = Math.round(task.speakSec * 1.8);
  const tips: string[] = [];
  if (words < target * 0.5) tips.push(`Try to keep talking until the time is up. Aim for about ${target} words (you said ${words}).`);
  else if (words < target * 0.8) tips.push(`Good length! Push for a little more: about ${target} words fills the time well.`);
  if (wpm && wpm < 90 && words > 20) tips.push('Your pace was slow. Use your prep time to plan 3 ideas, so the words come faster.');
  if (fillers > 3) tips.push(`You used ${fillers} fillers (um, uh). Pausing silently sounds more confident than "um".`);
  if (linking.length < 2) tips.push('Add linking words like "first", "also", "for example" and "finally" to organise your answer.');
  const missed = checks.filter((c) => !c.ok);
  if (missed.length) tips.push(`For this task, don't forget: ${missed.map((m) => m.label.replace(/\s*\(.*\)$/, '').toLowerCase()).join('; ')}.`);
  if (!tips.length) tips.push('Excellent! Your answer was full, organised and on task. Try a harder prompt next.');
  return { words, wpm, fillers, linking, checks, fixes, tips };
}

/* ------------------------------------------------------------------ */
/* History                                                             */
/* ------------------------------------------------------------------ */

const HIST = 'chatterbox:test-practice';
export interface TestAttempt {
  promptId: string;
  at: number;
  words: number;
  checksOk: number;
  checksTotal: number;
}
export function loadAttempts(): TestAttempt[] {
  try {
    return JSON.parse(localStorage.getItem(HIST) || '[]') as TestAttempt[];
  } catch {
    return [];
  }
}
export function saveAttempt(a: TestAttempt) {
  try {
    localStorage.setItem(HIST, JSON.stringify([a, ...loadAttempts()].slice(0, 200)));
  } catch {
    /* ignore */
  }
}
