import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Hint, Message, OrbState, Preferences, Recap } from '../lib/types';
import { createEngine, type ConversationEngine } from '../ai/engine';
import { createAudio, hasWebSpeechInput, AudioError, type SpeechInput, type SpeechOutput } from '../audio';
import { speechLang, BOLD_MOVES, BUSINESS_BOLD_MOVES, CURVEBALLS, resolveScenario } from '../lib/catalog';
import { uid } from '../lib/storage';

const SILENCE_MS = 2200; // generous — nervous learners should never feel rushed

export interface StudioApi {
  messages: Message[];
  orb: OrbState;
  interim: string;
  error: AudioError | Error | null;
  /** Gentle, non-error message (e.g. "didn't catch that"). */
  notice: string | null;
  clearError: () => void;
  canSpeak: boolean;
  engineKind: 'openai' | 'offline';
  hints: Hint[] | null;
  hintsLoading: boolean;
  boldMove: string | null;
  curveball: string | null;
  started: boolean;
  ending: boolean;
  start: () => Promise<void>;
  pressTalk: () => void;
  releaseTalk: () => void;
  toggleHandsFreeListening: () => void;
  sendText: (text: string) => void;
  requestHints: () => Promise<void>;
  dismissHints: () => void;
  throwCurveball: () => Promise<void>;
  skipBoldMove: () => void;
  replay: (m: Message) => void;
  end: () => Promise<Recap | null>;
  reset: () => void;
  level: () => number;
}

export function useStudio(prefs: Preferences, ai: boolean, openai: boolean): StudioApi {
  const [messages, setMessages] = useState<Message[]>([]);
  const [orb, setOrb] = useState<OrbState>('idle');
  const [interim, setInterim] = useState('');
  const [error, setError] = useState<AudioError | Error | null>(null);
  const [notice, setNoticeState] = useState<string | null>(null);
  const noticeTimer = useRef<number | undefined>(undefined);
  const setNotice = (n: string | null, ms = 4500) => {
    window.clearTimeout(noticeTimer.current);
    setNoticeState(n);
    if (n) noticeTimer.current = window.setTimeout(() => setNoticeState(null), ms);
  };
  const [hints, setHints] = useState<Hint[] | null>(null);
  const [hintsLoading, setHintsLoading] = useState(false);
  const [boldMove, setBoldMove] = useState<string | null>(null);
  const [curveball, setCurveball] = useState<string | null>(null);
  const [started, setStarted] = useState(false);
  const [ending, setEnding] = useState(false);

  const msgsRef = useRef<Message[]>([]);
  const prefsRef = useRef(prefs);
  prefsRef.current = prefs;
  const orbRef = useRef<OrbState>('idle');
  const busy = useRef(false);
  const nextBold = useRef(3);
  const userTurns = useRef(0);
  const alive = useRef(true);

  const setOrbState = (s: OrbState) => {
    orbRef.current = s;
    setOrb(s);
  };
  const commit = (m: Message[]) => {
    msgsRef.current = m;
    setMessages(m);
  };
  const push = (m: Omit<Message, 'id' | 'at'>) => {
    const full = { ...m, id: uid(), at: Date.now() } as Message;
    commit([...msgsRef.current, full]);
    return full;
  };

  // Engine is rebuilt when the settings that shape the persona change.
  const engine: ConversationEngine = useMemo(
    () => createEngine(prefs, ai, () => setNotice('The AI is busy right now, so Chatty used a practice reply. It will try the AI again next turn.', 6000)),
    [ai, prefs.targetLang, prefs.accent, prefs.nativeLang, prefs.level, prefs.vibe, prefs.scenarioId, prefs.customScenario],
  );
  const engineRef = useRef(engine);
  engineRef.current = engine;

  // Audio providers — created once per backend mode; handlers read refs.
  const audio = useRef<{ input: SpeechInput | null; output: SpeechOutput } | null>(null);
  const onFinalRef = useRef<(t: string, ms: number) => void>(() => {});
  useEffect(() => {
    audio.current = createAudio(openai, {
      onInterim: (t) => setInterim(t),
      onFinal: (t, ms) => onFinalRef.current(t, ms),
      onError: (e) => {
        setError(e);
        setInterim('');
        setOrbState('idle');
      },
    });
    return () => {
      audio.current?.input?.cancel();
      audio.current?.output.cancel();
    };
  }, [openai, ai]);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const lang = () => speechLang(prefsRef.current);

  const listen = useCallback(async () => {
    const input = audio.current?.input;
    if (!input || orbRef.current === 'listening' || busy.current) return;
    audio.current?.output.cancel();
    setError(null);
    setInterim('');
    setOrbState('listening');
    try {
      await input.start({ lang: lang(), autoStop: prefsRef.current.handsFree, silenceMs: SILENCE_MS });
    } catch (e) {
      setError(e instanceof Error ? e : new Error(String(e)));
      setOrbState('idle');
    }
  }, []);

  const speak = useCallback(async (text: string) => {
    const out = audio.current?.output;
    if (!out) return;
    setOrbState('speaking');
    await out.speak(text, lang(), prefsRef.current.speed);
    if (!alive.current || orbRef.current !== 'speaking') return;
    setOrbState('idle');
    if (prefsRef.current.handsFree && audio.current?.input) void listen();
  }, [listen]);

  const aiRespond = useCallback(
    async (kind: 'turn' | 'curveball', event?: string) => {
      busy.current = true;
      setOrbState('thinking');
      try {
        const eng = engineRef.current;
        const history = msgsRef.current;
        const res = kind === 'turn' ? await eng.turn(history) : await eng.curveball(history, event ?? '');
        if (!alive.current) return;
        // Attach the silent coaching to the learner's last line.
        if (res.correction) {
          const idx = [...history].map((m) => m.role).lastIndexOf('user');
          if (idx >= 0) commit(history.map((m, i) => (i === idx ? { ...m, correction: res.correction } : m)));
        }
        push({ role: 'ai', text: res.reply, translation: res.translation });
        busy.current = false;
        await speak(res.reply);
      } catch (e) {
        busy.current = false;
        setOrbState('idle');
        setError(new Error(e instanceof Error ? e.message : 'Chatterbox lost its train of thought. Try again.'));
      }
    },
    [speak],
  );

  const handleUserLine = useCallback(
    (text: string, speakingMs: number) => {
      setInterim('');
      const clean = text.trim();
      if (!clean) {
        setOrbState('idle');
        setNotice("I didn't catch that. Hold the button, speak a little louder, and let go when you finish.");
        if (prefsRef.current.handsFree) void listen();
        return;
      }
      setHints(null);
      setBoldMove(null);
      push({ role: 'user', text: clean, speakingMs });
      userTurns.current += 1;
      if (prefsRef.current.boldMoves && userTurns.current >= nextBold.current) {
        nextBold.current = userTurns.current + 3 + Math.round(Math.random());
        const moves = resolveScenario(prefsRef.current.scenarioId, prefsRef.current.customScenario).category === 'business' ? BUSINESS_BOLD_MOVES : BOLD_MOVES;
        setTimeout(() => alive.current && setBoldMove(moves[Math.floor(Math.random() * moves.length)]), 600);
      }
      void aiRespond('turn');
    },
    [aiRespond, listen],
  );
  onFinalRef.current = handleUserLine;

  const start = useCallback(async () => {
    setStarted(true);
    commit([]);
    userTurns.current = 0;
    nextBold.current = 3;
    setCurveball(null);
    setBoldMove(null);
    setHints(null);
    await aiRespond('turn');
  }, [aiRespond]);

  const pressTalk = useCallback(() => {
    if (busy.current) return;
    if (orbRef.current === 'speaking') audio.current?.output.cancel();
    void listen();
  }, [listen]);

  const releaseTalk = useCallback(() => {
    if (orbRef.current === 'listening') {
      setOrbState('thinking');
      audio.current?.input?.stop();
    }
  }, []);

  const toggleHandsFreeListening = useCallback(() => {
    if (orbRef.current === 'listening') {
      audio.current?.input?.cancel();
      setOrbState('idle');
      setInterim('');
    } else pressTalk();
  }, [pressTalk]);

  const sendText = useCallback(
    (text: string) => {
      if (busy.current || !text.trim()) return;
      audio.current?.input?.cancel();
      audio.current?.output.cancel();
      handleUserLine(text, 0);
    },
    [handleUserLine],
  );

  const requestHints = useCallback(async () => {
    setHintsLoading(true);
    try {
      setHints(await engineRef.current.hints(msgsRef.current));
    } catch {
      setError(new Error('Could not fetch a lifeline right now.'));
    } finally {
      setHintsLoading(false);
    }
  }, []);

  const throwCurveball = useCallback(async () => {
    if (busy.current) return;
    audio.current?.input?.cancel();
    audio.current?.output.cancel();
    const recent = msgsRef.current.filter((m) => m.role === 'event').map((m) => m.text);
    const options = CURVEBALLS.filter((c) => !recent.includes(c));
    const event = options[Math.floor(Math.random() * options.length)] ?? CURVEBALLS[0];
    setCurveball(event);
    push({ role: 'event', text: event });
    await aiRespond('curveball', event);
  }, [aiRespond]);

  const replay = useCallback((m: Message) => {
    if (busy.current) return;
    audio.current?.input?.cancel();
    void speak(m.text);
  }, [speak]);

  const end = useCallback(async () => {
    audio.current?.input?.cancel();
    audio.current?.output.cancel();
    setOrbState('idle');
    setEnding(true);
    try {
      return await engineRef.current.recap(msgsRef.current);
    } catch {
      setError(new Error('Could not generate the recap.'));
      return null;
    } finally {
      setEnding(false);
    }
  }, []);

  const reset = useCallback(() => {
    audio.current?.input?.cancel();
    audio.current?.output.cancel();
    busy.current = false;
    setOrbState('idle');
    commit([]);
    setStarted(false);
    setInterim('');
    setHints(null);
    setBoldMove(null);
    setCurveball(null);
    setError(null);
  }, []);

  const level = useCallback(() => {
    const a = audio.current;
    if (!a) return 0;
    if (orbRef.current === 'listening') return a.input?.level() ?? 0;
    if (orbRef.current === 'speaking') return a.output.level();
    return 0;
  }, []);

  return {
    messages,
    orb,
    interim,
    error,
    clearError: () => setError(null),
    notice,
    canSpeak: openai ? typeof MediaRecorder !== 'undefined' : hasWebSpeechInput(),
    engineKind: engine.kind,
    hints,
    hintsLoading,
    boldMove,
    curveball,
    started,
    ending,
    start,
    pressTalk,
    releaseTalk,
    toggleHandsFreeListening,
    sendText,
    requestHints,
    dismissHints: () => setHints(null),
    throwCurveball,
    skipBoldMove: () => setBoldMove(null),
    replay,
    end,
    reset,
    level,
  };
}
