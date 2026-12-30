/**
 * "Say it right": listen, repeat, and see which words came through.
 * Speech recognition is the judge, so a word that's recognised is a word
 * a listener would understand.
 */

export interface PronSet {
  id: string;
  emoji: string;
  title: string;
  sub: string;
  tip?: string;
  lines: string[];
}

export const PRON_SETS: PronSet[] = [
  {
    id: 'th', emoji: '👅', title: 'The "th" sound', sub: 'think, three, weather',
    tip: 'Put the tip of your tongue lightly between your teeth and blow air out. "Think", not "tink" or "sink".',
    lines: ['I think so.', 'Thank you for everything.', 'There are three of them.', 'The weather is better this month.', 'My brother and my mother are together.', 'I thought about it on Thursday.', 'This is the third time.', 'Both of them are healthy.'],
  },
  {
    id: 'vw', emoji: '💨', title: 'V and W', sub: 'very, wine, village',
    tip: 'For V, touch your top teeth to your bottom lip and buzz. For W, make your lips round like a kiss, then open.',
    lines: ['We visited a village.', 'It was very windy.', 'I would love a glass of water.', 'The view was wonderful.', 'Will you wait for me?', 'We have five vans and twelve vehicles.', 'What a lovely evening!', 'The video was very well made.'],
  },
  {
    id: 'rl', emoji: '🔁', title: 'R and L', sub: 'right, light, really',
    tip: 'For L, touch the tip of your tongue behind your top teeth. For R, pull your tongue back and don’t let it touch anything.',
    lines: ['Turn right at the light.', 'I really like it.', 'Please read the list.', 'The rain is late.', 'Let’s rent a car for the long road.', 'I’m learning a little every day.', 'The red lorry is really loud.', 'She collected all the rocks.'],
  },
  {
    id: 'pf', emoji: '🅿️', title: 'P and F', sub: 'pen, fan, coffee',
    tip: 'P is a little pop of air with your lips closed. F is soft air between your top teeth and bottom lip.',
    lines: ['Please pass the pepper.', 'A cup of coffee, please.', 'I prefer fresh fruit.', 'The photo is perfect.', 'My family is from the Philippines.', 'The fan is free.', 'Put the paper in the folder.', 'He finished the project on Friday.'],
  },
  {
    id: 'ii', emoji: '🐑', title: 'Ship or sheep', sub: 'live / leave, fill / feel',
    tip: 'Short "i" (ship, live) is quick and relaxed. Long "ee" (sheep, leave) is longer, with a smile.',
    lines: ['I live here, but I leave at six.', 'Please sit in this seat.', 'The ship has sheep on it.', 'I feel full. Don’t fill my cup.', 'Is it cheap or a chip?', 'We need it this week.', 'His team will win.', 'Eat it while it is hot.'],
  },
  {
    id: 'ed', emoji: '⏮️', title: 'Past tense -ed', sub: 'worked, visited, played',
    tip: '-ed sounds like "t" after sounds like k, p, s (worked = workt), "d" after most others (played), and "id" only after t or d (visited, needed).',
    lines: ['I worked late yesterday.', 'We visited my aunt.', 'She played the piano.', 'They watched a movie.', 'I needed more time.', 'He finished and walked home.', 'We talked and laughed a lot.', 'The shop opened at nine.'],
  },
  {
    id: 'everyday', emoji: '☕', title: 'Everyday phrases', sub: 'café, shop, small talk',
    lines: ['Could I have a medium latte, please?', 'How much is this?', 'Sorry, could you say that again?', 'Nice to meet you!', 'What do you do for work?', 'I’m just looking, thanks.', 'Can I pay by card?', 'Have a great weekend!'],
  },
  {
    id: 'work', emoji: '💼', title: 'Work & meetings', sub: 'sound clear and confident',
    lines: ['Let me get back to you on that.', 'Could you clarify what you mean?', 'I’ll send you an email this afternoon.', 'That’s a fair point.', 'Shall we move on to the next item?', 'The deadline is next Thursday.', 'Just to make sure I understand.', 'Thanks, everyone. Great meeting.'],
  },
  {
    id: 'test', emoji: '🇨🇦', title: 'Speaking-test phrases', sub: 'linking words that score well',
    lines: ['In my opinion, this is the better choice.', 'First of all, it is much cheaper.', 'For example, my sister had the same problem.', 'On the other hand, it takes longer.', 'I strongly believe that children need more sleep.', 'In conclusion, I would choose the first option.', 'I would suggest that you talk to your manager.', 'It looks like a busy park on a sunny afternoon.'],
  },
];

/* ------------------------------------------------------------------ */
/* Scoring                                                             */
/* ------------------------------------------------------------------ */

const NUM: Record<string, string> = { '0': 'zero', '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '6': 'six', '7': 'seven', '8': 'eight', '9': 'nine', '10': 'ten', '12': 'twelve' };
// Words that sound the same: recognition can pick either.
const SAME: string[][] = [['to', 'too', 'two'], ['there', 'their', "they're"], ['its', "it's"], ['for', 'four'], ['right', 'write'], ['by', 'buy', 'bye'], ['see', 'sea'], ['week', 'weak'], ['hour', 'our'], ['no', 'know'], ['ok', 'okay'], ['lorry', 'laurie'], ['i', 'eye']];

export const normWord = (w: string) => {
  const x = w.toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z0-9']/g, '');
  return NUM[x] ?? x.replace(/^'+|'+$/g, '');
};
const same = (a: string, b: string) => a === b || SAME.some((g) => g.includes(a) && g.includes(b)) || a.replace(/'/g, '') === b.replace(/'/g, '');

export interface WordResult {
  word: string; // as written in the target
  ok: boolean;
  heard?: string; // what was recognised in its place
}

/** Line up target and heard words (longest common subsequence) and mark each target word. */
export function scoreLine(target: string, heard: string): { words: WordResult[]; score: number } {
  const tw = target.split(/\s+/).filter((w) => normWord(w));
  const t = tw.map(normWord);
  const h = heard.split(/\s+/).map(normWord).filter(Boolean);
  const dp = Array.from({ length: t.length + 1 }, () => new Array<number>(h.length + 1).fill(0));
  for (let i = t.length - 1; i >= 0; i--)
    for (let j = h.length - 1; j >= 0; j--) dp[i][j] = same(t[i], h[j]) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const words: WordResult[] = [];
  let i = 0;
  let j = 0;
  while (i < t.length) {
    if (j < h.length && same(t[i], h[j])) {
      words.push({ word: tw[i], ok: true });
      i++;
      j++;
    } else if (j < h.length && dp[i][j + 1] > dp[i + 1][j]) {
      j++;
    } else {
      // Missed: note the word heard around here (if it wasn't used for a match).
      const cand = j < h.length && !(dp[i + 1][j] > dp[i + 1][j + 1]) ? h[j] : undefined;
      words.push({ word: tw[i], ok: false, heard: cand });
      if (cand && dp[i + 1][j + 1] === dp[i][j]) j++;
      i++;
    }
  }
  const score = t.length ? Math.round((words.filter((w) => w.ok).length / t.length) * 100) : 0;
  return { words, score };
}

/** A sound tip when a word was heard as a typical sound swap (three → tree). */
export function soundTip(word: string, heard?: string): string | null {
  const w = normWord(word);
  const h = heard ? normWord(heard) : '';
  const shown = word.replace(/[^A-Za-z'’-]/g, '');
  if (!h || h === w) return null;

  if (/th/.test(w) && (h.replace(/^(t|d|s|f|z)/, 'th') === w || /^th/.test(w) && /^(t|d|s|f|z)(?!h)/.test(h))) return `"${shown}": put your tongue between your teeth for "th".`;
  if (/^v/.test(w) && /^(b|w)/.test(h)) return `"${shown}": top teeth on your bottom lip for "v".`;
  if (/v/.test(w) && h.replace(/b|w/g, 'v') === w) return `"${shown}": top teeth on your bottom lip for "v".`;
  if (/^w/.test(w) && /^v/.test(h)) return `"${shown}": round your lips for "w", no teeth.`;
  if (/[rl]/.test(w) && h.replace(/[rl]/g, '_') === w.replace(/[rl]/g, '_')) return `"${shown}": check your R and L.`;
  if (/[pf]/.test(w) && h.replace(/[pf]/g, '_') === w.replace(/[pf]/g, '_')) return `"${shown}": P pops with closed lips; F is air through your teeth.`;
  if (/ed$/.test(w) && w.startsWith(h)) return `"${shown}": don’t drop the -ed ending.`;
  if (/s$/.test(w) && w === `${h}s`) return `"${shown}": say the final "s".`;
  if (/ee|ea|i/.test(w) && h.replace(/ee|ea|i/g, '_') === w.replace(/ee|ea|i/g, '_')) return `"${shown}": short "i" (ship) or long "ee" (sheep)?`;

  return null;
}

/* ------------------------------------------------------------------ */
/* Best scores                                                         */
/* ------------------------------------------------------------------ */

const KEY = 'chatterbox:pron-best';
export function loadBest(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}') as Record<string, number>;
  } catch {
    return {};
  }
}
export function saveBest(line: string, score: number) {
  const b = loadBest();
  if ((b[line] ?? -1) >= score) return;
  b[line] = score;
  try {
    localStorage.setItem(KEY, JSON.stringify(b));
  } catch {
    /* ignore */
  }
}
