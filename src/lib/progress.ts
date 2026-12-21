import type { SessionRecord } from './types';

export interface SessionPoint {
  at: number;
  turns: number;
  words: number;
  wordsPerTurn: number;
  /** Share of sentences with nothing to fix (0..1). */
  accuracy: number;
  uniqueWords: number;
  speakingMs: number;
}

export function sessionPoint(s: SessionRecord): SessionPoint {
  const user = s.messages.filter((m) => m.role === 'user');
  const turns = user.length || s.recap.turns || 0;
  const fixes = user.filter((m) => m.correction).length;
  return {
    at: s.startedAt,
    turns,
    words: s.recap.words,
    wordsPerTurn: turns ? s.recap.words / turns : 0,
    accuracy: turns ? (turns - fixes) / turns : 0,
    uniqueWords: s.recap.uniqueWords,
    speakingMs: s.recap.speakingMs,
  };
}

/** Oldest first, only sessions where the learner actually spoke. */
export function progressPoints(sessions: SessionRecord[]): SessionPoint[] {
  return sessions.map(sessionPoint).filter((p) => p.turns > 0).sort((a, b) => a.at - b.at);
}

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

/** Compare the latest sessions with the first ones (up to 3 each). */
export function trend(points: SessionPoint[]) {
  const n = Math.min(3, Math.floor(points.length / 2));
  if (n < 1) return null;
  const early = points.slice(0, n);
  const late = points.slice(-n);
  return {
    wordsPerTurn: [avg(early.map((p) => p.wordsPerTurn)), avg(late.map((p) => p.wordsPerTurn))] as const,
    accuracy: [avg(early.map((p) => p.accuracy)), avg(late.map((p) => p.accuracy))] as const,
    uniqueWords: [avg(early.map((p) => p.uniqueWords)), avg(late.map((p) => p.uniqueWords))] as const,
  };
}

/** Mistakes that keep coming back, grouped by their explanation. */
export function repeatMistakes(sessions: SessionRecord[], limit = 3) {
  const groups = new Map<string, { explanation: string; count: number; example: { said: string; better: string } }>();
  for (const s of sessions)
    for (const m of s.messages) {
      const c = m.role === 'user' ? m.correction : null;
      if (!c?.explanation) continue;
      const key = c.explanation.toLowerCase().replace(/["“”'‘’]/g, '').slice(0, 60);
      const g = groups.get(key);
      if (g) g.count++;
      else groups.set(key, { explanation: c.explanation, count: 1, example: { said: c.original, better: c.upgrade } });
    }
  return [...groups.values()].filter((g) => g.count > 1).sort((a, b) => b.count - a.count).slice(0, limit);
}

/** Ready to move up a level? Long, mostly-correct answers over the last 3 sessions. */
export function readyToLevelUp(points: SessionPoint[]): boolean {
  const last = points.slice(-3);
  return last.length === 3 && avg(last.map((p) => p.accuracy)) >= 0.85 && avg(last.map((p) => p.wordsPerTurn)) >= 8;
}

export const pctChange = (from: number, to: number) => (from > 0 ? Math.round(((to - from) / from) * 100) : 0);

/** Friendly "better than last time" lines for the recap. */
export function winsVsLastTime(prev: SessionPoint, now: SessionPoint): string[] {
  const wins: string[] = [];
  const longer = pctChange(prev.wordsPerTurn, now.wordsPerTurn);
  if (longer >= 10) wins.push(`🗣️ Your answers were ${longer}% longer than last time`);
  const acc = Math.round((now.accuracy - prev.accuracy) * 100);
  if (acc >= 5) wins.push(`✅ ${acc} points more sentences with nothing to fix`);
  if (now.uniqueWords > prev.uniqueWords) wins.push(`📚 You used ${now.uniqueWords - prev.uniqueWords} more different words`);
  if (now.speakingMs > prev.speakingMs * 1.1 && prev.speakingMs > 0) wins.push('⏱️ You talked for longer than last time');
  return wins.length ? wins : ['🌱 Every conversation counts. Try answering with one extra sentence next time.'];
}
