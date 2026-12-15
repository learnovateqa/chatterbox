import type { Flashcard } from './types';

/** Leitner-style intervals per box, in days. Box 0 = review again this session. */
const DAYS = [0, 1, 3, 7, 16, 35];
const DAY = 86_400_000;

export type Grade = 'again' | 'good' | 'easy';

export const isDue = (c: Flashcard, now = Date.now()) => !c.due || c.due <= now;
export const dueCards = (cards: Flashcard[], now = Date.now()) => cards.filter((c) => isDue(c, now));

export function grade(card: Flashcard, g: Grade, now = Date.now()): Flashcard {
  const box = g === 'again' ? 0 : Math.min(DAYS.length - 1, (card.box ?? 0) + (g === 'easy' ? 2 : 1));
  const due = g === 'again' ? now + 60_000 : now + DAYS[box] * DAY;
  return { ...card, box, due };
}

/** Human label for when a card comes back, e.g. "in 3 days". */
export function nextLabel(card: Flashcard, g: Grade): string {
  const box = g === 'again' ? 0 : Math.min(DAYS.length - 1, (card.box ?? 0) + (g === 'easy' ? 2 : 1));
  const d = g === 'again' ? 0 : DAYS[box];
  return d === 0 ? 'soon' : d === 1 ? 'tomorrow' : `in ${d} days`;
}

export const mastered = (cards: Flashcard[]) => cards.filter((c) => (c.box ?? 0) >= 4).length;
