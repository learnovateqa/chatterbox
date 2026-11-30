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
