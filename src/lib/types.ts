/** Languages you can practise speaking. */
export type LangCode = 'es' | 'fr' | 'en' | 'de' | 'it' | 'pt' | 'ja';
/** Languages used for translations and explanations (ISO 639-1). */
export type NativeCode = string;
export type EnglishAccent = 'en-US' | 'en-GB' | 'en-CA' | 'en-AU';
export type Cefr = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type VibeId = 'warm' | 'witty' | 'dramatic' | 'direct';
export type Speed = 0.8 | 1 | 1.15;
export type OrbState = 'idle' | 'listening' | 'thinking' | 'speaking';

export interface Scenario {
  id: string;
  title: string;
  emoji: string;
  category: 'practical' | 'business' | 'playful' | 'custom';
  blurb: string;
  /** Who the AI plays and the setting, fed to the engine. */
  setup: string;
}

export interface Preferences {
  targetLang: LangCode;
  nativeLang: NativeCode;
  accent: EnglishAccent;
  level: Cefr;
  vibe: VibeId;
  scenarioId: string;
  customScenario: string;
  speed: Speed;
  handsFree: boolean;
  pureListening: boolean;
  boldMoves: boolean;
  /** Browser voice name for Chatty ('' = best available). */
  voiceName: string;
  /** 'auto' follows the phone or computer's own light/dark setting. */
  theme: 'dark' | 'light' | 'auto';
}

export interface Correction {
  original: string;
  upgrade: string;
  explanation: string;
}

export interface Message {
  id: string;
  role: 'user' | 'ai' | 'event';
  text: string;
  /** Translation into the user's native language (AI messages, optional). */
  translation?: string;
  correction?: Correction | null;
  /** Milliseconds the user spent speaking this line. */
  speakingMs?: number;
  at: number;
}

export interface Hint {
  phrase: string;
  translation: string;
}

export interface VocabUpgrade {
  instead: string;
  try: string;
  translation: string;
}

export interface Recap {
  speakingMs: number;
  words: number;
  uniqueWords: number;
  turns: number;
  bestLine: { quote: string; why: string } | null;
  upgrades: VocabUpgrade[];
  focus: { pattern: string; example: string; tip: string } | null;
}

export interface SessionRecord {
  id: string;
  startedAt: number;
  endedAt: number;
  prefs: Pick<Preferences, 'targetLang' | 'nativeLang' | 'level' | 'vibe'>;
  scenarioTitle: string;
  messages: Message[];
  recap: Recap;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  lang: LangCode;
  note?: string;
  createdAt: number;
  /** Spaced-repetition box (0 = new/forgotten … 5 = well known). */
  box?: number;
  /** Next review time (ms). Missing = due now. */
  due?: number;
}

/** What the conversation engine returns for one AI turn. */
export interface TurnResult {
  reply: string;
  translation?: string;
  correction: Correction | null;
}
