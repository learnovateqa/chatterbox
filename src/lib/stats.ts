import type { Message } from './types';

export function tokenize(text: string): string[] {
  // Unicode-aware; for CJK (no spaces) fall back to characters.
  const words = text.toLowerCase().match(/[\p{L}\p{M}'’-]+/gu) ?? [];
  if (words.length === 1 && /[぀-ヿ一-鿿]/.test(words[0])) return [...words[0]];
  return words;
}

export function computeStats(history: Message[]) {
  const user = history.filter((m) => m.role === 'user');
  const tokens = user.flatMap((m) => tokenize(m.text));
  return {
    speakingMs: user.reduce((s, m) => s + (m.speakingMs ?? 0), 0),
    words: tokens.length,
    uniqueWords: new Set(tokens).size,
    turns: user.length,
  };
}

export function formatDuration(ms: number): string {
  const s = Math.round(ms / 1000);
  const m = Math.floor(s / 60);
  return m ? `${m}m ${String(s % 60).padStart(2, '0')}s` : `${s}s`;
}

/** Consecutive days (ending today or yesterday) with at least one session. */
export function practiceStreak(dates: number[], now = Date.now()): number {
  const day = (t: number) => {
    const d = new Date(t);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  };
  const days = new Set(dates.map(day));
  const DAY = 86_400_000;
  let cursor = day(now);
  if (!days.has(cursor)) cursor -= DAY; // today not done yet: streak still alive from yesterday
  let n = 0;
  while (days.has(cursor)) {
    n++;
    cursor = day(cursor - DAY / 2); // DST-safe step back one calendar day
  }
  return n;
}
