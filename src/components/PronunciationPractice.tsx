import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Headphones, Mic, Snail, Square } from 'lucide-react';
import { WebSpeechInput, WebSpeechOutput, hasWebSpeechInput } from '../audio/webSpeech';
import { OpenAITTSOutput } from '../audio/openaiAudio';
import { geminiSpeech } from '../audio/geminiAudio';
import { keyStore } from '../ai/openaiClient';
import type { SpeechOutput } from '../audio/types';
import { loadBest, PRON_SETS, saveBest, scoreLine, soundTip, type PronSet, type WordResult } from '../lib/pronunciation';

const cheer = (s: number) => (s === 100 ? 'Perfect! 🎉' : s >= 85 ? 'Great job! 👏' : s >= 60 ? 'Nearly there! 💪' : 'Let’s try again 🙂');

export function PronunciationPractice({ accent, speed, onClose }: { accent: string; speed: number; onClose: () => void }) {
  const [set, setSet] = useState<PronSet | null>(null);
  const [i, setI] = useState(0);
  const [state, setState] = useState<'idle' | 'playing' | 'listening'>('idle');
  const [heard, setHeard] = useState('');
  const [result, setResult] = useState<{ words: WordResult[]; score: number } | null>(null);
  const [error, setError] = useState('');
  const [typed, setTyped] = useState('');
  const best = useMemo(() => loadBest(), [result, set]);
  const canSpeak = hasWebSpeechInput();
  const input = useRef<WebSpeechInput | null>(null);
  const out = useRef<SpeechOutput | null>(null);
  const voice = () => (out.current ??= keyStore.provider() === 'gemini' ? new OpenAITTSOutput(geminiSpeech, 'gemini') : new WebSpeechOutput());
  const line = set?.lines[i] ?? '';

  useEffect(
    () => () => {
      input.current?.cancel();
      out.current?.cancel();
    },
    [],
  );

  const play = async (rate: number) => {
    input.current?.cancel();
    setState('playing');
    await voice().speak(line, accent, rate);
    setState('idle');
  };

  const check = (said: string) => {
    setHeard(said);
    const r = scoreLine(line, said);
    setResult(r);
    saveBest(line, r.score);
  };

  const listen = () => {
    if (state === 'listening') return input.current?.stop();
    out.current?.cancel();
    setError('');
    setHeard('');
    setResult(null);
    setState('listening');
    input.current = new WebSpeechInput({
      onInterim: (t) => setHeard(t),
      onFinal: (t) => {
        setState('idle');
        if (!t) return setError("I didn't hear anything. Tap the mic and say the sentence.");
        check(t);
      },
      onError: (e) => {
        setState('idle');
        setError(e.code === 'mic-blocked' ? 'The microphone is blocked. Allow it in your browser settings.' : 'Sorry, listening failed. Please try again.');
      },
    });
    input.current.start({ lang: accent, autoStop: true, silenceMs: 1300 }).catch(() => setState('idle'));
  };

  const go = (n: number) => {
    input.current?.cancel();
    out.current?.cancel();
    setI(n);
    setHeard('');
    setResult(null);
    setError('');
    setTyped('');
    setState('idle');
  };

  const tips = result ? [...new Set(result.words.filter((w) => !w.ok).map((w) => soundTip(w.word, w.heard)).filter(Boolean) as string[])] : [];

  return (
    <main className="flex-1 overflow-y-auto animate-screen-in">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 pt-6 pb-16">
        <button
          className="btn-ghost h-9 px-3 mb-5"
          onClick={() => {
            input.current?.cancel();
            out.current?.cancel();
            if (set) {
              setSet(null);
              go(0);
            } else onClose();
          }}
        >
          <ArrowLeft size={15} /> {set ? 'All sounds' : 'Home'}
        </button>

        {!set ? (
          <>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">🎯 Say it right</h1>
            <p className="text-muted mt-2 font-semibold">Listen, repeat, and see every word you said clearly in green. Pick a sound or a set of phrases.</p>
            <div className="mt-6 grid sm:grid-cols-2 gap-3">
              {PRON_SETS.map((s) => {
                const done = s.lines.filter((l) => (best[l] ?? 0) >= 85).length;
                return (
                  <button key={s.id} className="panel rounded-3xl p-4 text-left hover:-translate-y-0.5 transition" onClick={() => (setSet(s), go(0))}>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl" aria-hidden>{s.emoji}</span>
                      <span className="font-display text-lg font-semibold">{s.title}</span>
                      <span className="ml-auto text-xs font-bold text-muted">
                        {done}/{s.lines.length} ✓
                      </span>
                    </div>
                    <div className="text-sm text-muted mt-0.5">{s.sub}</div>
                    <div className="mt-2 h-1.5 rounded-full bg-[rgb(var(--fg)/0.08)] overflow-hidden">
                      <div className="h-full bg-sage-400" style={{ width: `${(done / s.lines.length) * 100}%` }} />
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="text-2xl" aria-hidden>{set.emoji}</span>
              <h1 className="font-display text-2xl font-semibold">{set.title}</h1>
              <span className="ml-auto text-sm text-muted font-bold">
                {i + 1} / {set.lines.length}
              </span>
            </div>
            {set.tip && <p className="text-sm panel rounded-2xl px-4 py-3">👄 {set.tip}</p>}

            <div className="panel rounded-3xl p-6 text-center">
              <p className="font-display text-2xl sm:text-3xl font-semibold leading-snug">
                {result
                  ? result.words.map((w, k) => (
                      <span key={k} className={`${w.ok ? 'text-sage-500' : 'text-accent underline decoration-wavy underline-offset-4'} mr-2`}>
                        {w.word}
                      </span>
                    ))
                  : line}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <button className="btn-ghost h-11" onClick={() => void play(speed)} disabled={state === 'playing'}>
                  <Headphones size={15} /> Listen
                </button>
                <button className="btn-ghost h-11" onClick={() => void play(Math.min(speed, 0.75))} disabled={state === 'playing'}>
                  <Snail size={15} /> Slowly
                </button>
              </div>

              {canSpeak ? (
                <button
                  className={`mt-5 mx-auto grid place-items-center h-20 w-20 rounded-full text-white shadow-lg transition ${state === 'listening' ? 'bg-[rgb(var(--accent))] scale-110 animate-pulse' : 'bg-[linear-gradient(135deg,rgb(var(--accent)),#b98cff)] hover:scale-105'}`}
                  onClick={listen}
                  aria-label={state === 'listening' ? 'Stop' : 'Say it'}
                >
                  {state === 'listening' ? <Square size={26} /> : <Mic size={30} />}
                </button>
              ) : (
                <form
                  className="mt-5 flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    check(typed);
                  }}
                >
                  <input className="field" placeholder="Speaking isn’t available in this browser. Type what you’d say." value={typed} onChange={(e) => setTyped(e.target.value)} />
                  <button className="btn-primary h-11 px-4">Check</button>
                </form>
              )}
              <p className="text-xs text-muted mt-2 min-h-[1rem]">
                {state === 'listening' ? (heard ? `“${heard}”` : 'Listening… say the sentence') : canSpeak && !result ? 'Tap the mic and say the sentence' : ''}
              </p>
              {error && <p className="text-sm text-accent mt-1">{error}</p>}
            </div>

            {result && (
              <div className="panel rounded-3xl p-5">
                <div className="flex items-baseline gap-3">
                  <span className="font-display text-4xl font-semibold">{result.score}%</span>
                  <span className="font-bold">{cheer(result.score)}</span>
                  {best[line] !== undefined && <span className="ml-auto text-xs text-muted">best: {best[line]}%</span>}
                </div>
                <p className="text-sm text-muted mt-1">I heard: “{heard}”</p>
                {tips.length > 0 && (
                  <ul className="mt-3 text-sm space-y-1">
                    {tips.map((t) => (
                      <li key={t}>👄 {t}</li>
                    ))}
                  </ul>
                )}
                {result.score < 100 && !tips.length && <p className="text-sm mt-3">Listen again, then say the red words a little slower and clearer.</p>}
              </div>
            )}

            <div className="flex gap-2">
              <button className="btn-ghost h-12" onClick={() => go(Math.max(0, i - 1))} disabled={i === 0}>
                <ArrowLeft size={15} /> Back
              </button>
              {i < set.lines.length - 1 ? (
                <button className="btn-primary h-12 px-6 ml-auto" onClick={() => go(i + 1)}>
                  Next <ArrowRight size={15} />
                </button>
              ) : (
                <button className="btn-primary h-12 px-6 ml-auto" onClick={() => (setSet(null), go(0))}>
                  Done 🎉
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
