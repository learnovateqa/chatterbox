import type { Flashcard, Preferences, SessionRecord } from './types';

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
  targetLang: 'es',
  nativeLang: 'en',
  level: 'B1',
  vibe: 'witty',
  scenarioId: 'cereal',
  customScenario: '',
  speed: 1,
  handsFree: false,
  pureListening: false,
  boldMoves: true,
  theme: 'dark',
};

export const storage = {
  loadPrefs(): Preferences {
    const theme = read<string | null>(K.theme, null);
    const p = { ...DEFAULT_PREFS, ...read<Partial<Preferences>>(K.prefs, {}) };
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
