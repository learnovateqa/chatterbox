import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Check, Headphones, Loader2, Mic, RotateCcw, Square, X } from 'lucide-react';
import { WebSpeechInput, WebSpeechOutput, hasWebSpeechInput } from '../audio/webSpeech';
import { OpenAITTSOutput } from '../audio/openaiAudio';
import { geminiSpeech } from '../audio/geminiAudio';
import { aiJson, keyStore } from '../ai/openaiClient';
import { analyse, loadAttempts, saveAttempt, TASKS, type TestFeedback, type TestPrompt, type TestTask } from '../lib/celpip';
import type { SpeechOutput } from '../audio/types';

type Phase = 'pick' | 'ready' | 'prep' | 'speak' | 'review';
interface AiFeedback {
  estimate?: string;
  strengths?: string[];
  improve?: string[];
  better?: string;
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export function TestPractice({ accent, smart, speed, onClose }: { accent: string; smart: boolean; speed: number; onClose: () => void }) {
  const [phase, setPhase] = useState<Phase>('pick');
  const [task, setTask] = useState<TestTask>(TASKS[0]);
  const [prompt, setPrompt] = useState<TestPrompt>(TASKS[0].prompts[0]);
  const [left, setLeft] = useState(0);
  const [live, setLive] = useState('');
  const [typed, setTyped] = useState('');
  const [fb, setFb] = useState<TestFeedback | null>(null);
  const [ai, setAi] = useState<AiFeedback | null>(null);
  const [aiState, setAiState] = useState<'idle' | 'loading' | 'error'>('idle');
  const [showWords, setShowWords] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [micError, setMicError] = useState('');
  const attempts = useMemo(() => loadAttempts(), [phase]);
  const canSpeak = hasWebSpeechInput();

  const said = useRef('');
  const speakStart = useRef(0);
  const input = useRef<WebSpeechInput | null>(null);
  const phaseRef = useRef<Phase>('pick');
  phaseRef.current = phase;
  const out = useRef<SpeechOutput | null>(null);
  const voice = () => (out.current ??= keyStore.provider() === 'gemini' ? new OpenAITTSOutput(geminiSpeech, 'gemini') : new WebSpeechOutput());

  // Countdown
  useEffect(() => {
    if (phase !== 'prep' && phase !== 'speak') return;
    if (left <= 0) {
      if (phase === 'prep') startSpeaking();
      else finish();
      return;
    }
    const t = window.setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, left]);

  useEffect(
    () => () => {
      input.current?.cancel();
      out.current?.cancel();
    },
    [],
  );

  const choose = (t: TestTask, p: TestPrompt) => {
    setTask(t);
    setPrompt(p);
    setFb(null);
    setAi(null);
    setAiState('idle');
    setLive('');
    setTyped('');
    setMicError('');
    setPhase('ready');
  };

  const startPrep = () => {
    out.current?.cancel();
    setPlaying(false);
    setLeft(task.prepSec);
    setPhase('prep');
  };

  const listen = () => {
    input.current = new WebSpeechInput({
      onInterim: (t) => setLive([said.current, t].filter(Boolean).join(' ')),
      onFinal: (t) => {
        if (t) said.current = [said.current, t].filter(Boolean).join(' ');
        setLive(said.current);
        // Browsers stop listening after a pause; keep going until time is up.
        if (phaseRef.current === 'speak') window.setTimeout(() => phaseRef.current === 'speak' && listen(), 150);
      },
      onError: (e) => setMicError(e.code === 'mic-blocked' ? 'The microphone is blocked. Allow it in your browser, or type your answer below.' : e.message),
    });
    input.current.start({ lang: accent, autoStop: false, silenceMs: 99_000 }).catch((e: Error) => setMicError(e.message));
  };

  const startSpeaking = () => {
    said.current = '';
    setLive('');
    speakStart.current = performance.now();
    setLeft(task.speakSec);
    setPhase('speak');
    if (canSpeak) listen();
  };

  const finish = () => {
    setPhase('review');
    const ms = performance.now() - speakStart.current;
    input.current?.stop();
    // Give the recogniser a moment to deliver its last words.
    window.setTimeout(() => {
      const text = [said.current, typed].filter(Boolean).join(' ').trim() || live.trim();
      setLive(text);
      const f = analyse(task, text, Math.min(ms, task.speakSec * 1000));
      setFb(f);
      saveAttempt({ promptId: prompt.id, at: Date.now(), words: f.words, checksOk: f.checks.filter((c) => c.ok).length, checksTotal: f.checks.length });
      if (smart && f.words >= 10) void askAi(text);
    }, 700);
  };

  const askAi = async (text: string) => {
    setAiState('loading');
    try {
      const sys =
        'You are an experienced, encouraging English speaking examiner. The learner did a CELPIP-style speaking practice task. ' +
        'The answer was captured by speech recognition, so ignore punctuation and small recognition errors. ' +
        'Judge content/coherence, vocabulary, listenability (grammar and flow) and task fulfillment. ' +
        'Reply as JSON: {"estimate": "a CELPIP-style practice level such as \\"6–7\\", with 3–6 words why", "strengths": [2 short points], "improve": [2–3 short, specific points], "better": "a natural improved version of 2–3 of their sentences, same ideas"}. ' +
        'Use simple English. Be honest but kind.';
      const user = `Task ${task.n} (${task.title}). Prompt: ${prompt.text}\nSpeaking time: ${task.speakSec} seconds.\nLearner's answer: """${text}"""`;
      setAi(await aiJson<AiFeedback>(sys, user));
      setAiState('idle');
    } catch {
      setAiState('error');
    }
  };

  const play = async (text: string) => {
    if (playing) {
      out.current?.cancel();
      setPlaying(false);
      return;
    }
    setPlaying(true);
    await voice().speak(text, accent, speed);
    setPlaying(false);
  };

  const best = (id: string) => attempts.find((a) => a.promptId === id);

  return (
    <main className="flex-1 overflow-y-auto animate-screen-in">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 pt-6 pb-16">
        <div className="flex items-center gap-2 mb-5">
          <button className="btn-ghost h-9 px-3" onClick={phase === 'pick' ? onClose : () => (input.current?.cancel(), out.current?.cancel(), setPhase('pick'))}>
            <ArrowLeft size={15} /> {phase === 'pick' ? 'Home' : 'All tasks'}
          </button>
          <span className="ml-auto text-[11px] text-muted text-right">Practice in the style of CELPIP Speaking · original prompts · not official</span>
        </div>

        {phase === 'pick' && (
          <>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">🇨🇦 Speaking test practice</h1>
            <p className="text-muted mt-2 font-semibold">
              8 task types like the CELPIP Speaking test. Read the task, plan during the prep time, then speak until the timer ends. You get feedback and a strong sample answer.
            </p>
            <div className="mt-6 space-y-3">
              {TASKS.map((t) => (
                <div key={t.n} className="panel rounded-3xl p-4">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl" aria-hidden>{t.emoji}</span>
                    <h2 className="font-display text-lg font-semibold">
                      Task {t.n}: {t.title}
                    </h2>
                    <span className="ml-auto text-xs text-muted shrink-0">
                      prep {t.prepSec}s · speak {t.speakSec}s
                    </span>
                  </div>
                  <p className="text-sm text-muted mt-1">{t.how}</p>
                  <div className="mt-3 grid sm:grid-cols-2 gap-2">
                    {t.prompts.map((p, i) => {
                      const a = best(p.id);
                      return (
                        <button key={p.id} className="text-left rounded-2xl border border-[rgb(var(--line))] px-3 py-2 hover:border-[rgb(var(--accent))] transition" onClick={() => choose(t, p)}>
                          <div className="text-xs font-extrabold text-muted">Prompt {i + 1}{a ? ` · last try: ${a.words} words, ${a.checksOk}/${a.checksTotal} ✓` : ''}</div>
                          <div className="text-sm line-clamp-2">{p.text}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {phase !== 'pick' && (
          <div className="space-y-4">
            <div className="panel rounded-3xl p-5">
              <div className="eyebrow">
                Task {task.n} · {task.title}
              </div>
              <p className="mt-2 text-lg font-semibold leading-snug">{prompt.text}</p>
              {prompt.scene && (
                <div className="mt-4">
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 rounded-2xl p-3 bg-[rgb(var(--fg)/0.04)]" role="img" aria-label={prompt.scene.map((s) => s.word).join(', ')}>
                    {prompt.scene.map((s) => (
                      <div key={s.word} className="text-center">
                        <div className="text-3xl sm:text-4xl" aria-hidden>{s.emoji}</div>
                        {showWords && <div className="text-[10px] leading-tight text-muted mt-1">{s.word}</div>}
                      </div>
                    ))}
                  </div>
                  <button className="text-xs font-bold text-accent mt-1.5 hover:underline" onClick={() => setShowWords((v) => !v)}>
                    {showWords ? 'Hide the words (harder)' : 'Show the words'}
                  </button>
                </div>
              )}
              {prompt.options && (
                <div className="mt-4 grid sm:grid-cols-2 gap-2">
                  {prompt.options.map((o) => (
                    <div key={o.title} className="rounded-2xl border border-[rgb(var(--line))] p-3">
                      <div className="font-bold">{o.title}</div>
                      <ul className="text-sm text-muted mt-1 list-disc pl-4">
                        {o.points.map((pt) => (
                          <li key={pt}>{pt}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
              <p className="text-xs text-muted mt-3">💡 {task.how}</p>
            </div>

            {phase === 'ready' && (
              <div className="flex flex-wrap gap-2">
                <button className="btn-primary h-12 px-6" onClick={startPrep}>
                  Start · {task.prepSec}s to prepare
                </button>
                <button className="btn-ghost h-12" onClick={() => void play(prompt.text)}>
                  <Headphones size={15} /> {playing ? 'Stop' : 'Read it to me'}
                </button>
              </div>
            )}

            {(phase === 'prep' || phase === 'speak') && (
              <div className="panel rounded-3xl p-5 text-center">
                <div className="eyebrow">{phase === 'prep' ? '🧠 Prepare: plan 3 ideas' : '🎙️ Speak now'}</div>
                <div className={`font-display text-6xl font-semibold mt-2 tabular-nums ${phase === 'speak' && left <= 10 ? 'text-accent' : ''}`}>{fmt(left)}</div>
                <div className="mt-3 h-2 rounded-full bg-[rgb(var(--fg)/0.08)] overflow-hidden">
                  <div
                    className="h-full bg-[rgb(var(--accent))] transition-all duration-1000 ease-linear"
                    style={{ width: `${(left / (phase === 'prep' ? task.prepSec : task.speakSec)) * 100}%` }}
                  />
                </div>
                {phase === 'prep' ? (
                  <button className="btn-ghost h-11 mt-4" onClick={startSpeaking}>
                    <Mic size={15} /> I'm ready, start speaking
                  </button>
                ) : (
                  <>
                    {canSpeak && !micError ? (
                      <p className="mt-4 text-sm text-left min-h-[3rem] whitespace-pre-wrap">{live || <span className="text-muted">Listening… keep talking until the timer ends.</span>}</p>
                    ) : (
                      <textarea
                        className="field h-auto py-2 mt-4 text-left"
                        rows={4}
                        placeholder="Speaking isn’t available here, so type your answer."
                        value={typed}
                        onChange={(e) => setTyped(e.target.value)}
                        autoFocus
                      />
                    )}
                    {micError && <p className="text-xs text-accent mt-2">{micError}</p>}
                    <button className="btn-ghost h-11 mt-3" onClick={finish}>
                      <Square size={14} /> Finish early
                    </button>
                  </>
                )}
              </div>
            )}

            {phase === 'review' && (
              <div className="space-y-4">
                {!fb ? (
                  <div className="panel rounded-3xl p-5 flex items-center gap-2 text-muted">
                    <Loader2 size={16} className="animate-spin" /> Checking your answer…
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-3 gap-2">
                      <Stat label="Words" value={String(fb.words)} sub={`aim ~${Math.round(task.speakSec * 1.8)}`} />
                      <Stat label="Words / min" value={fb.wpm ? String(fb.wpm) : '—'} sub="aim 110–150" />
                      <Stat label="Fillers" value={String(fb.fillers)} sub="um, uh…" />
                    </div>
                    <div className="panel rounded-3xl p-5">
                      <div className="eyebrow mb-2">Task checklist</div>
                      <ul className="space-y-1.5">
                        {fb.checks.map((c) => (
                          <li key={c.label} className="flex gap-2 text-sm">
                            {c.ok ? <Check size={16} className="text-sage-500 shrink-0 mt-0.5" /> : <X size={16} className="text-accent shrink-0 mt-0.5" />}
                            <span className={c.ok ? '' : 'text-muted'}>{c.label}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="eyebrow mt-4 mb-1">Tips</div>
                      <ul className="text-sm space-y-1 list-disc pl-4">
                        {fb.tips.map((t) => (
                          <li key={t}>{t}</li>
                        ))}
                      </ul>
                      {fb.fixes.length > 0 && (
                        <>
                          <div className="eyebrow mt-4 mb-1">✨ Natural upgrades</div>
                          <ul className="text-sm space-y-1.5">
                            {fb.fixes.map((f) => (
                              <li key={f.original}>
                                <span className="line-through text-muted">{f.original}</span> → <b>{f.upgrade}</b>
                                <div className="text-xs text-muted">{f.why}</div>
                              </li>
                            ))}
                          </ul>
                        </>
                      )}
                    </div>

                    {smart && (
                      <div className="panel rounded-3xl p-5">
                        <div className="eyebrow mb-2">🧠 AI examiner (practice estimate, not an official score)</div>
                        {aiState === 'loading' && (
                          <p className="text-sm text-muted flex items-center gap-2">
                            <Loader2 size={14} className="animate-spin" /> Listening to your answer like an examiner…
                          </p>
                        )}
                        {aiState === 'error' && <p className="text-sm text-muted">The AI is busy right now. Try again in a minute.</p>}
                        {ai && (
                          <div className="text-sm space-y-2">
                            {ai.estimate && (
                              <p>
                                <b>Estimated level:</b> {ai.estimate}
                              </p>
                            )}
                            {!!ai.strengths?.length && (
                              <div>
                                <b>👍 Strengths</b>
                                <ul className="list-disc pl-4">{ai.strengths.map((s) => <li key={s}>{s}</li>)}</ul>
                              </div>
                            )}
                            {!!ai.improve?.length && (
                              <div>
                                <b>🎯 To improve</b>
                                <ul className="list-disc pl-4">{ai.improve.map((s) => <li key={s}>{s}</li>)}</ul>
                              </div>
                            )}
                            {ai.better && (
                              <p>
                                <b>💬 Say it better:</b> {ai.better}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    <details className="panel rounded-3xl p-5">
                      <summary className="cursor-pointer font-bold">📝 What I heard you say</summary>
                      <p className="text-sm mt-2 whitespace-pre-wrap">{live || '(nothing was heard)'}</p>
                    </details>

                    <div className="panel rounded-3xl p-5">
                      <div className="flex items-center gap-2">
                        <div className="eyebrow">⭐ A strong sample answer</div>
                        <button className="btn-ghost h-8 px-3 ml-auto text-xs" onClick={() => void play(prompt.sample)}>
                          <Headphones size={13} /> {playing ? 'Stop' : 'Listen'}
                        </button>
                      </div>
                      <p className="text-sm mt-2 leading-relaxed">{prompt.sample}</p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button className="btn-primary h-12 px-6" onClick={() => choose(task, prompt)}>
                        <RotateCcw size={15} /> Try again
                      </button>
                      <button
                        className="btn-ghost h-12"
                        onClick={() => {
                          const next = TASKS[(TASKS.indexOf(task) + 1) % TASKS.length];
                          choose(next, next.prompts[0]);
                        }}
                      >
                        Next task →
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="panel rounded-2xl p-3 text-center">
      <div className="text-[11px] font-extrabold text-muted uppercase tracking-wide">{label}</div>
      <div className="font-display text-2xl font-semibold">{value}</div>
      <div className="text-[10px] text-muted">{sub}</div>
    </div>
  );
}
