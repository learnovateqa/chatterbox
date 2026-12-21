import type { Flashcard, Preferences, SessionRecord } from './types';
import { ACCENTS, guessNativeLang } from './catalog';

const K = {
  prefs: 'chatterbox:prefs',
  sessions: 'chatterbox:sessions',
  cards: 'chatterbox:flashcards',
  theme: 'chatterbox:theme',
};

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
  } catch {
    /* storage full or blocked — the app keeps working in memory */
  }
}

export const DEFAULT_PREFS: Preferences = {
  targetLang: 'en',
  nativeLang: 'es',
  accent: 'en-US',
  level: 'A2',
  vibe: 'warm',
  scenarioId: 'intro',
  customScenario: '',
  speed: 1,
  handsFree: false,
  pureListening: false,
  boldMoves: true,
  voiceName: '',
  theme: 'dark',
};

export const storage = {
  /** True until the learner has saved preferences once (drives the welcome flow). */
  isFirstVisit(): boolean {
    try {
      return !localStorage.getItem(K.prefs);
    } catch {
      return false;
    }
  },
  loadPrefs(): Preferences {
    const theme = read<string | null>(K.theme, null);
    const saved = read<Partial<Preferences> | null>(K.prefs, null);
    const p = { ...DEFAULT_PREFS, ...(saved ?? {}) };
    if (!saved) p.nativeLang = guessNativeLang(p.targetLang);
    // Drop accents that are no longer offered (e.g. a saved 'en-IN').
    if (!ACCENTS.some((a) => a.id === p.accent)) p.accent = DEFAULT_PREFS.accent;
    if (theme === 'light' || theme === 'dark') p.theme = theme;
    else if (!localStorage.getItem?.(K.prefs) && window.matchMedia?.('(prefers-color-scheme: light)').matches) p.theme = 'light';
    return p;
  },
  savePrefs(p: Preferences) {
    write(K.prefs, p);
    try {
      localStorage.setItem(K.theme, p.theme);
    } catch {
      /* ignore */
    }
  },
  loadSessions: () => read<SessionRecord[]>(K.sessions, []),
  saveSessions: (s: SessionRecord[]) => write(K.sessions, s.slice(0, 50)),
  loadCards: () => read<Flashcard[]>(K.cards, []),
  saveCards: (c: Flashcard[]) => write(K.cards, c),
};

export const uid = () => (crypto.randomUUID?.() ?? Math.random().toString(36).slice(2)) as string;
