import type { Correction, Hint, Message, Preferences, Recap, TurnResult, VocabUpgrade } from '../lib/types';
import { ACCENTS, langName, resolveScenario, VIBES } from '../lib/catalog';
import type { ChatLine, PromptContext } from './prompts';
import { BANKS } from './offlineBank';
import { computeStats, tokenize } from '../lib/stats';
import { aiTask } from './openaiClient';
import { curveballReaction, fullerAnswer, suggestReplies } from './offlineHints';
import { alreadyAnswered, helpReply, isBounce, topicAsked, moodReaction, sentences, STUCK, understand, type SceneKind } from './offlineSmart';

const SERVICE_SCENES = ['coffee', 'airport', 'hotel', 'restaurant', 'shopping', 'directions', 'phone', 'rent', 'doctor'];
import { EN_BUSINESS_WRAP, EN_CHAT, EN_INTERVIEW_WRAP, EN_PLAYFUL_CHAT, EN_SERVICE_CHAT, EN_WORK_SOCIAL } from './offlineEnglish';
import type { AiTask } from './prompts';

export interface ConversationEngine {
  readonly kind: 'openai' | 'offline';
  turn(history: Message[]): Promise<TurnResult>;
  curveball(history: Message[], event: string): Promise<TurnResult>;
  hints(history: Message[]): Promise<Hint[]>;
  recap(history: Message[]): Promise<Recap>;
}

export function promptContext(p: Preferences): PromptContext {
  const vibe = VIBES.find((v) => v.id === p.vibe) ?? VIBES[0];
  const sc = resolveScenario(p.scenarioId, p.customScenario);
  return {
    targetLanguage:
      p.targetLang === 'en' ? `${ACCENTS.find((a) => a.id === p.accent)?.name ?? 'American'} English` : langName(p.targetLang),
    nativeLanguage: langName(p.nativeLang),
    level: p.level,
    vibeName: vibe.name,
    vibePersona: vibe.persona,
    scenario:
      `${sc.title}. ${sc.setup}` +
      (sc.category === 'business'
        ? ' BUSINESS ENGLISH SCENE: speak in a realistic professional register for the learner\'s level and naturally use common workplace expressions (e.g. "follow up", "action items", "touch base", "get back to you"). In corrections, also upgrade phrasing that is grammatical but sounds too blunt or informal for work (e.g. "I want" -> "I\'d like", "Send me" -> "Could you send me"). Lifeline hints should be useful professional phrases.'
        : ''),
  };
}

const toLines = (h: Message[]): ChatLine[] => h.map((m) => ({ role: m.role, text: m.text }));

/* ------------------------------------------------------------------ */
/* OpenAI-backed engine (via the local /api proxy)                     */
/* ------------------------------------------------------------------ */
export class RemoteEngine implements ConversationEngine {
  readonly kind = 'openai' as const;
  constructor(private prefs: Preferences) {}

  private call<T>(task: AiTask, history: Message[], extra?: string): Promise<T> {
    return aiTask<T>(task, promptContext(this.prefs), toLines(history), extra);
  }

  async turn(history: Message[]): Promise<TurnResult> {
    const r = await this.call<TurnResult>('turn', history);
    return { reply: String(r.reply ?? '…'), translation: r.translation, correction: validCorrection(r.correction) };
  }
  async curveball(history: Message[], event: string): Promise<TurnResult> {
    const r = await this.call<TurnResult>('curveball', history, event);
    return { reply: String(r.reply ?? '…'), translation: r.translation, correction: null };
  }
  async hints(history: Message[]): Promise<Hint[]> {
    const r = await this.call<{ hints: Hint[] }>('hints', history);
    return (r.hints ?? []).slice(0, 3);
  }
  async recap(history: Message[]): Promise<Recap> {
    const stats = computeStats(history);
    const r = await this.call<Partial<Recap>>('recap', history);
    return {
      ...stats,
      bestLine: r.bestLine?.quote ? r.bestLine : stats.turns ? heuristicBest(history) : null,
      upgrades: (r.upgrades ?? []).filter((u) => u?.try).slice(0, 3),
      focus: r.focus?.pattern ? r.focus : null,
    };
  }
}

function validCorrection(c: unknown): Correction | null {
  if (!c || typeof c !== 'object') return null;
  const o = c as Correction;
  if (!o.original || !o.upgrade || o.original.trim().toLowerCase() === o.upgrade.trim().toLowerCase()) return null;
  return { original: o.original, upgrade: o.upgrade, explanation: o.explanation ?? '' };
}

/* ------------------------------------------------------------------ */
/* Offline demo engine — zero config, runs entirely in the browser.    */
/* ------------------------------------------------------------------ */
const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export class OfflineEngine implements ConversationEngine {
  readonly kind = 'offline' as const;
  private used = new Set<string>();
  constructor(private prefs: Preferences) {}

  private get bank() {
    return BANKS[this.prefs.targetLang] ?? BANKS.en!;
  }
  private get scene() {
    return this.bank.scenes?.[this.prefs.scenarioId];
  }
  private get business() {
    return resolveScenario(this.prefs.scenarioId, this.prefs.customScenario).category === 'business';
  }
  private get beginner() {
    return this.prefs.level === 'A1' || this.prefs.level === 'A2';
  }
  /** Glosses in the bank are English; only show them when that helps. */
  private gloss(en: string) {
    return this.prefs.nativeLang === 'en' && this.prefs.targetLang !== 'en' ? en : undefined;
  }
  private fresh<T extends [string, string]>(list: T[]): T {
    const unused = list.filter((l) => !this.used.has(l[0]));
    const line = pick(unused.length ? unused : list);
    this.used.add(line[0]);
    return line;
  }

  async turn(history: Message[]): Promise<TurnResult> {
    await wait(500 + Math.random() * 500);
    const b = this.bank;
    const lastUser = [...history].reverse().find((m) => m.role === 'user');
    if (!lastUser) {
      const o = this.scene ? this.scene.openers[this.beginner ? 0 : this.scene.openers.length - 1] : this.fresh(b.openers);
      this.used.add(o[0]);
      return { reply: o[0], translation: this.gloss(o[1]), correction: null };
    }
    if (this.prefs.targetLang === 'en') return this.englishTurn(history, lastUser);
    const short = tokenize(lastUser.text).length <= 2;
    const intent = b.intents?.find((i) => i.re.test(lastUser.text.trim()));
    const vibeLines = (this.business && b.businessReactions?.[this.prefs.vibe]) || b.vibe[this.prefs.vibe];
    const react = this.fresh(intent ? intent.lines : vibeLines);
    // Scene questions first (they always make sense); generic ones only once those run out.
    const unused = (l: [string, string][] = []) => l.filter((x) => !this.used.has(x[0]));
    const sceneLeft = unused(this.scene?.followUps);
    const generic = [...b.followUps, ...(this.beginner && b.easy ? b.easy : [])];
    const follow =
      short && !intent ? this.fresh(b.stuck) : sceneLeft.length ? this.fresh(sceneLeft) : this.fresh(unused(generic).length ? unused(generic) : generic);
    return {
      reply: `${react[0]} ${follow[0]}`,
      translation: this.gloss(`${react[1]} ${follow[1]}`),
      correction: this.correct(lastUser.text),
    };
  }

  /**
   * English (most learners): react to what was actually said, answer the
   * learner's questions in character, and never ask about something they
   * already told us.
   */
  private lastLead = '';
  private get sceneKind(): SceneKind {
    const id = this.prefs.scenarioId;
    if (SERVICE_SCENES.includes(id)) return 'service';
    if (['art', 'cereal'].includes(id)) return 'playful';
    if (['pineapples', 'dinner'].includes(id)) return 'fun';
    if (['networking', 'smalltalk', 'intro', 'workday'].includes(id) || !this.business) return 'social';
    return 'business';
  }

  private englishTurn(history: Message[], lastUser: Message): TurnResult {
    const b = this.bank;
    const text = lastUser.text.trim();
    const idx = history.lastIndexOf(lastUser);
    const lastAi = [...history.slice(0, idx)].reverse().find((m) => m.role === 'ai')?.text ?? '';
    let lastAiQ = sentences(lastAi).filter((x) => x.endsWith('?')).pop() ?? sentences(lastAi).filter((x) => /^(tell me|describe|give me|talk about|explain)\b/i.test(x)).pop() ?? '';
    // "How about you?" can't be re-asked on its own: turn the learner's own question back to them.
    if (isBounce(lastAiQ)) {
      const theirs = [...history.slice(0, idx)].reverse().find((m) => m.role === 'user')?.text.trim().replace(/[.!?]*$/, '');
      lastAiQ = theirs ? `${theirs[0].toUpperCase()}${theirs.slice(1)}?` : '';
    }
    const userLines = history.filter((m) => m.role === 'user').map((m) => m.text);
    const u = understand(text, this.prefs.scenarioId, lastAi, this.business, userLines);
    const correction = this.correct(text);

    // Asking for help ("repeat please", "what does refund mean?", "slowly please"): help, don't move on.
    const help = helpReply(text, lastAiQ, lastAi);
    if (help) return { reply: help, correction: null };

    // Stuck: reassure and ask the same thing again.
    if (STUCK.test(text))
      return {
        reply: lastAiQ ? `No worries, take your time! ${lastAiQ}` : `No worries! ${this.fresh(b.stuck)[0]}`,
        correction: null,
      };

    let lead = [u.echo, u.answer].filter(Boolean).join(' ');
    let moodOnly = false;
    if (!lead) {
      // Greetings and thanks only count when that's (nearly) all the learner said.
      const intent = b.intents?.find((i) => i.re.test(text) && !/\?/.test(i.re.source) && (tokenize(text).length <= 5 || !i.re.source.includes('hello')));
      moodOnly = !(intent && !u.farewell);
      lead = intent && !u.farewell ? this.fresh(intent.lines)[0] : moodReaction(text, this.prefs.vibe, this.sceneKind, this.lastLead, this.prefs.scenarioId);
    }
    // Never say the exact same reaction twice in a row.
    if (lead && lead === this.lastLead) lead = moodReaction(text, this.prefs.vibe, this.sceneKind, this.lastLead, this.prefs.scenarioId);
    this.lastLead = lead;

    if (u.farewell)
      return {
        reply: `${u.echo ? `${u.echo} ` : ''}${pick(['It was so nice talking to you!', 'Lovely chatting with you!', 'Great conversation!'])} See you soon! Tap End to see how you did.`,
        correction,
      };

    const aiSaid = history.filter((m) => m.role === 'ai').map((m) => m.text.toLowerCase());
    const open = (l: [string, string][] = []) =>
      l.filter((x) => !this.used.has(x[0]) && !alreadyAnswered(x[0], userLines) && !aiSaid.some((a) => a.includes(x[0].toLowerCase())) && !topicAsked(x[0], aiSaid));
    // The scene is done and the learner just says thanks: close warmly instead of starting a new topic.
    const sceneDone = !open(this.scene?.followUps).length;
    if (sceneDone && !u.answer && /^(ok |okay )?(thank you|thanks|thank you so much|thanks a lot|thank you very much)( (doctor|so much|very much|for your (time|help)|for having me))?[.!]*$/i.test(text) && userLines.length >= 4) {
      const closing = this.prefs.scenarioId === 'doctor' ? 'You’re welcome. Take care, and feel better soon!' : this.prefs.scenarioId === 'interview' ? 'Thank you for coming in. It was lovely to meet you!' : SERVICE_SCENES.includes(this.prefs.scenarioId) ? 'You’re welcome! Have a lovely day.' : 'Thank you too! This was really helpful.';
      return { reply: `${closing} Tap End to see how you did.`, correction };
    }
    let follow: string;
    if (u.repeat && lastAiQ) follow = lastAiQ;
    else if (u.answer && u.bounce) follow = u.bounce;
    else if (u.ask && !this.used.has(u.ask) && !alreadyAnswered(u.ask, userLines)) {
      follow = u.ask;
      this.used.add(u.ask);
    } else {
      // Scene questions in their written order (a barista asks size, then milk, then here or to go).
      const kind = this.sceneKind;
      const workSocial = ['networking', 'smalltalk', 'workday'].includes(this.prefs.scenarioId);
      const pool = this.prefs.scenarioId === 'interview' ? EN_INTERVIEW_WRAP : kind === 'business' ? EN_BUSINESS_WRAP : kind === 'service' ? EN_SERVICE_CHAT : kind === 'playful' ? EN_PLAYFUL_CHAT : workSocial ? EN_WORK_SOCIAL : EN_CHAT;
      // Service and meeting wrap-ups go in order; small talk can wander.
      const left = open(pool);
      const done: [string, string] | undefined =
        kind === 'service' ? [pick(['Just let me know if you need anything else!', 'Let me know if you need anything!']), ''] : kind === 'business' ? [pick(['Let me know if anything else comes up.', 'Thanks, that covers it for me.']), ''] : undefined;
      const next = open(this.scene?.followUps)[0] ?? (kind === 'service' || kind === 'business' ? (left[0] ?? done) : undefined) ?? this.fresh(left.length ? left : pool);
      this.used.add(next[0]);
      follow = next[0];
    }
    // Don't stack openers ("Of course. Oh no. What's wrong?") or two questions in a row.
    if (moodOnly && /^(oh no|ok\b|okay|i see|sure|great|right|thanks|sorry|so,)/i.test(follow)) return { reply: follow, correction };
    // "Great to meet you, Maria. Nice! And where…" → drop the scripted "Nice!" when we already reacted.
    if (lead) follow = follow.replace(/^(?:[Nn]ice|[Gg]reat|[Cc]ool|[Ll]ovely|OK|Ok|[Oo]kay)[!.,]\s+(?=[A-Z])/, '');
    if (u.answer && /\?\s*$/.test(u.answer) && !u.echo) return { reply: u.answer, correction };
    return { reply: `${lead} ${follow}`, correction };
  }

  private correct(text: string): Correction | null {
    const rules = this.business ? [...this.bank.rules, ...(this.bank.businessRules ?? [])] : this.bank.rules;
    for (const rule of rules) {
      const m = text.match(rule.re);
      if (m) return { original: m[0].trim(), upgrade: rule.upgrade(m).trim(), explanation: rule.why };
    }
    return null;
  }

  async curveball(_history: Message[] = [], event = ''): Promise<TurnResult> {
    await wait(400);
    if (this.prefs.targetLang === 'en' && event) return { reply: curveballReaction(event, this.business), correction: null };
    const c = this.fresh(this.bank.curveball);
    return { reply: c[0], translation: this.gloss(c[1]), correction: null };
  }

  async hints(history: Message[] = []): Promise<Hint[]> {
    await wait(250);
    // English: real answers to the question Chatty just asked.
    const lastAi = [...history].reverse().find((m) => m.role === 'ai')?.text;
    if (this.prefs.targetLang === 'en' && lastAi) return suggestReplies(lastAi, this.beginner).map((phrase) => ({ phrase, translation: '' }));
    const source = this.business && this.bank.businessHints ? this.bank.businessHints : this.bank.hints;
    const pool = [...source].sort(() => Math.random() - 0.5).slice(0, 3);
    return pool.map(([phrase, en]) => ({ phrase, translation: this.prefs.targetLang === 'en' ? '' : en }));
  }

  async recap(history: Message[]): Promise<Recap> {
    await wait(700);
    const stats = computeStats(history);
    const corrections = history.map((m) => m.correction).filter(Boolean) as Correction[];
    const upgrades: VocabUpgrade[] = corrections.slice(0, 3).map((c) => ({ instead: c.original, try: c.upgrade, translation: c.explanation }));
    // Very short answers → show a fuller way to say the same thing.
    if (this.prefs.targetLang === 'en')
      history.forEach((m, i) => {
        if (upgrades.length >= 3 || m.role !== 'user' || tokenize(m.text).length > 3) return;
        const q = [...history.slice(0, i)].reverse().find((x) => x.role === 'ai')?.text ?? '';
        const full = fullerAnswer(q, m.text);
        if (full && !upgrades.some((u) => u.try === full)) upgrades.push({ instead: m.text, try: full, translation: 'Say a little more: a full sentence, plus one detail.' });
      });
    for (const [phrase, en] of this.business && this.bank.businessHints ? this.bank.businessHints : this.bank.hints) {
      if (upgrades.length >= 3) break;
      upgrades.push({ instead: '—', try: phrase, translation: en });
    }
    const first = corrections[0];
    const userMsgs = history.filter((m) => m.role === 'user');
    const avg = userMsgs.length ? userMsgs.reduce((n, m) => n + tokenize(m.text).length, 0) / userMsgs.length : 0;
    const askedBack = userMsgs.some((m) => /\?|^(what|where|when|why|how|do|does|did|are|is|can|could|would)\b|\b(and you|what about you|how about you)\b/i.test(m.text.trim()));
    const habit = this.prefs.targetLang !== 'en' || first
      ? null
      : avg < 4
        ? { pattern: 'Say a little more', example: '"Two bags." → "Two bags, and one small bag for the plane."', tip: 'Your answers were short. Try a full sentence plus one detail each time.' }
        : !askedBack
          ? { pattern: 'Ask a question back', example: '"I\'m from Manila. What about you?"', tip: 'Real conversations go both ways. After you answer, ask Chatty something.' }
          : { pattern: 'Add a reason', example: '"I like it here, because the people are friendly."', tip: 'Great answers! Next time, add "because…" to explain why.' };
    return {
      ...stats,
      bestLine: stats.turns ? heuristicBest(history) : null,
      upgrades,
      focus: first
        ? { pattern: 'Watch this habit', example: `${first.original} → ${first.upgrade}`, tip: first.explanation }
        : habit ?? {
            pattern: 'Stretch your answers',
            example: 'Answer + reason + question back',
            tip: 'Next time, try giving a reason for each answer and then bouncing a question back.',
          },
    };
  }
}

/** Longest line with the richest vocabulary wins. */
function heuristicBest(history: Message[]): Recap['bestLine'] {
  const lines = history.filter((m) => m.role === 'user' && !m.correction);
  const pool = lines.length ? lines : history.filter((m) => m.role === 'user');
  if (!pool.length) return null;
  const best = pool.reduce((a, b) => (new Set(tokenize(b.text)).size > new Set(tokenize(a.text)).size ? b : a));
  return { quote: best.text, why: 'Your most varied, fluent line of the session.' };
}

/**
 * Real AI with a safety net: if a call fails (free limit hit, no signal),
 * the built-in practice partner answers that turn so the chat never stalls.
 */
class ResilientEngine implements ConversationEngine {
  readonly kind = 'openai' as const;
  private remote: RemoteEngine;
  private offline: OfflineEngine;
  constructor(prefs: Preferences, private onFallback?: (why: string) => void) {
    this.remote = new RemoteEngine(prefs);
    this.offline = new OfflineEngine(prefs);
  }
  private async safe<T>(run: () => Promise<T>, backup: () => Promise<T>): Promise<T> {
    try {
      return await run();
    } catch (e) {
      this.onFallback?.(e instanceof Error ? e.message : String(e));
      return backup();
    }
  }
  turn(h: Message[]) {
    return this.safe(() => this.remote.turn(h), () => this.offline.turn(h));
  }
  curveball(h: Message[], ev: string) {
    return this.safe(() => this.remote.curveball(h, ev), () => this.offline.curveball());
  }
  hints(h: Message[]) {
    return this.safe(() => this.remote.hints(h), () => this.offline.hints());
  }
  recap(h: Message[]) {
    return this.safe(() => this.remote.recap(h), () => this.offline.recap(h));
  }
}

export function createEngine(prefs: Preferences, ai: boolean, onFallback?: (why: string) => void): ConversationEngine {
  return ai ? new ResilientEngine(prefs, onFallback) : new OfflineEngine(prefs);
}
