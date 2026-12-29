import { useEffect, useState } from 'react';
import { GEMINI_VOICES, geminiVoice, geminiVoiceResting, sayQuick, setGeminiVoice, voicesFor } from '../audio';
import { geminiSpeech } from '../audio/geminiAudio';
import { ArrowRight, Sparkles, KeyRound, Loader2, Check, Play } from 'lucide-react';
import { keyStore, validateKey } from '../ai/openaiClient';
import type { Backend } from '../hooks/useBackend';
import type { LangCode, Preferences } from '../lib/types';
import { speechLang, ACCENTS, CUSTOM_SCENARIO_ID, LANGUAGES, LEVELS, NATIVE_LANGUAGES, SCENARIOS, VIBES } from '../lib/catalog';
import { Drawer } from './Drawer';

interface Props {
  open: boolean;
  prefs: Preferences;
  onChange: (p: Partial<Preferences>) => void;
  onClose: () => void;
  onStart: () => void;
  inSession: boolean;
  welcome?: boolean;
  backend: Backend | null;
  onKeyChange: () => void;
}

export function SetupDrawer({ open, prefs, onChange, onClose, onStart, inSession, welcome, backend, onKeyChange }: Props) {
  const cat = SCENARIOS.find((s) => s.id === prefs.scenarioId)?.category;
  const [tab, setTab] = useState<'practical' | 'business' | 'playful'>(cat === 'business' || cat === 'playful' ? cat : 'practical');
  const sameLang = prefs.targetLang === prefs.nativeLang;

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={welcome ? 'Welcome to Chatterbox! 👋' : 'Quick-start'}
      footer={
        <div className="flex items-center gap-3">
          <p className="text-xs text-muted flex-1 leading-snug">
            {inSession ? 'Starting fresh ends the current conversation.' : 'Saved automatically. Change anything mid-session.'}
          </p>
          <button className="btn-primary" onClick={onStart} disabled={prefs.scenarioId === CUSTOM_SCENARIO_ID && !prefs.customScenario.trim()}>
            {inSession ? 'Restart scene' : 'Start talking'} <ArrowRight size={16} />
          </button>
        </div>
      }
    >
      <div className="space-y-8">
        {welcome && (
          <div className="rounded-3xl p-4 bg-[rgb(var(--accent)/0.1)] border-[1.5px] border-[rgb(var(--accent)/0.3)] text-sm leading-relaxed">
            <b>Let’s set you up in 20 seconds.</b> Pick the language you want to speak, your own language (for hints and tips), and how
            confident you feel. Not sure about your level? Start with <b>A2</b> — you can change it any time.
          </div>
        )}
        <section className="grid grid-cols-2 gap-3">
          <LangSelect
            label="I want to speak"
            value={prefs.targetLang}
            options={LANGUAGES}
            onChange={(v) => onChange({ targetLang: v as LangCode })}
          />
          <LangSelect label="My language" value={prefs.nativeLang} options={NATIVE_LANGUAGES} onChange={(v) => onChange({ nativeLang: v })} />
          {sameLang && <p className="col-span-2 text-xs text-coral-400">Pick your own language here so hints and tips can be translated for you.</p>}
          {prefs.targetLang === 'en' && (
            <div className="col-span-2">
              <span className="eyebrow block mb-2">Accent</span>
              <div className="grid grid-cols-4 gap-1.5" role="radiogroup" aria-label="English accent">
                {ACCENTS.map((a) => (
                  <button
                    key={a.id}
                    role="radio"
                    aria-checked={prefs.accent === a.id}
                    onClick={() => onChange({ accent: a.id })}
                    className={`rounded-2xl py-2 border-[1.5px] text-xs font-bold transition hover:-translate-y-0.5 ${prefs.accent === a.id ? 'border-[rgb(var(--accent))] bg-[rgb(var(--accent)/0.1)]' : 'hairline'}`}
                  >
                    <span className="block text-xl leading-none mb-1" aria-hidden>{a.flag}</span>
                    {a.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        <section>
          <h3 className="eyebrow mb-3">Level</h3>
          <div className="grid grid-cols-6 gap-1 p-1 rounded-2xl panel" role="radiogroup" aria-label="CEFR level">
            {LEVELS.map((l) => (
              <button
                key={l.id}
                role="radio"
                aria-checked={prefs.level === l.id}
                onClick={() => onChange({ level: l.id })}
                className={`h-10 rounded-xl text-sm font-extrabold transition ${prefs.level === l.id ? 'bg-accent text-white' : 'hover:bg-ink-500/10'}`}
              >
                {l.id}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">
            <span className="font-medium text-[rgb(var(--fg))]">{LEVELS.find((l) => l.id === prefs.level)?.label}</span> —{' '}
            {LEVELS.find((l) => l.id === prefs.level)?.desc}
          </p>
        </section>

        <section>
          <h3 className="eyebrow mb-3">Partner vibe</h3>
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="AI partner vibe">
            {VIBES.map((v) => {
              const on = prefs.vibe === v.id;
              return (
                <button
                  key={v.id}
                  role="radio"
                  aria-checked={on}
                  onClick={() => onChange({ vibe: v.id })}
                  className={`text-left rounded-2xl p-3 border-[1.5px] transition hover:-translate-y-0.5 ${on ? 'border-[rgb(var(--accent))] bg-[rgb(var(--accent)/0.08)]' : 'hairline hover:bg-ink-500/5'}`}
                >
                  <div className="text-3xl leading-none mb-2" aria-hidden>{v.emoji}</div>
                  <div className="text-sm font-semibold leading-tight">{v.name}</div>
                  <div className="text-xs text-muted mt-0.5">{v.tagline}</div>
                </button>
              );
            })}
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-3">
            <h3 className="eyebrow">Scenario deck</h3>
          </div>
          <div className="flex gap-1 mb-3">
            {([
              ['practical', '🌍 Everyday'],
              ['business', '💼 Business'],
              ['playful', '🎭 Just for fun'],
            ] as const).map(([t, label]) => (
              <button key={t} className="chip h-8 flex-1 justify-center" aria-pressed={tab === t} onClick={() => setTab(t)}>
                {label}
              </button>
            ))}
          </div>
          <div className="space-y-2" role="radiogroup" aria-label="Scenario">
            {SCENARIOS.filter((s) => s.category === tab).map((s) => {
              const on = prefs.scenarioId === s.id;
              return (
                <button
                  key={s.id}
                  role="radio"
                  aria-checked={on}
                  onClick={() => onChange({ scenarioId: s.id })}
                  className={`w-full text-left rounded-2xl px-4 py-3 border-[1.5px] transition flex items-center gap-3 hover:-translate-y-0.5 ${on ? 'border-[rgb(var(--accent))] bg-[rgb(var(--accent)/0.08)]' : 'hairline hover:bg-ink-500/5'}`}
                >
                  <span className="text-2xl leading-none shrink-0" aria-hidden>{s.emoji}</span>
                  <span>
                    <span className="block text-sm font-semibold leading-snug">{s.title}</span>
                    <span className="block text-xs text-muted mt-0.5">{s.blurb}</span>
                  </span>
                </button>
              );
            })}
            <div
              className={`rounded-xl px-4 py-3 border transition ${prefs.scenarioId === CUSTOM_SCENARIO_ID ? 'border-[rgb(var(--accent))] bg-[rgb(var(--accent)/0.08)]' : 'hairline'}`}
            >
              <label className="flex items-center gap-2 text-sm font-semibold mb-2" htmlFor="custom-scn">
                <Sparkles size={14} className="text-accent" /> Custom scenario
              </label>
              <textarea
                id="custom-scn"
                rows={2}
                className="field h-auto py-2 resize-none"
                placeholder="e.g. Returning a haunted lamp to an IKEA employee"
                value={prefs.customScenario}
                onFocus={() => onChange({ scenarioId: CUSTOM_SCENARIO_ID })}
                onChange={(e) => onChange({ customScenario: e.target.value, scenarioId: CUSTOM_SCENARIO_ID })}
              />
            </div>
          </div>
        </section>

        <VoicePicker prefs={prefs} onChange={onChange} backend={backend} />

        <section>
          <h3 className="eyebrow mb-3">Look</h3>
          <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="Light or dark">
            {([
              ['light', '☀️', 'Light'],
              ['dark', '🌙', 'Dark'],
              ['auto', '📱', 'Auto'],
            ] as const).map(([id, icon, name]) => (
              <button
                key={id}
                role="radio"
                aria-checked={prefs.theme === id}
                onClick={() => onChange({ theme: id })}
                className={`rounded-2xl py-2 border-[1.5px] text-xs font-bold transition hover:-translate-y-0.5 ${prefs.theme === id ? 'border-[rgb(var(--accent))] bg-[rgb(var(--accent)/0.1)]' : 'hairline'}`}
              >
                <span className="block text-xl leading-none mb-1" aria-hidden>{icon}</span>
                {name}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-muted mt-2">Auto follows your phone or computer’s own light or dark setting.</p>
        </section>

        <AiEngine backend={backend} onKeyChange={onKeyChange} />

        <section>
          <h3 className="eyebrow mb-3">Extras</h3>
          <Toggle
            label="Bold Move nudges"
            hint="A skippable creative challenge every 3–4 turns."
            checked={prefs.boldMoves}
            onChange={(v) => onChange({ boldMoves: v })}
          />
        </section>
      </div>
    </Drawer>
  );
}

function LangSelect({ label, value, options, onChange }: {
  label: string;
  value: string;
  options: { code: string; name: string; native: string }[];
  onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <span className="eyebrow block mb-2">{label}</span>
      <select className="field appearance-none cursor-pointer" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((l) => (
          <option key={l.code} value={l.code}>
            {l.name === l.native ? l.name : `${l.name} · ${l.native}`}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Toggle({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-3 cursor-pointer">
      <span className="flex-1">
        <span className="block text-sm font-medium">{label}</span>
        {hint && <span className="block text-xs text-muted">{hint}</span>}
      </span>
      <button
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 rounded-full transition shrink-0 ${checked ? 'bg-accent' : 'bg-ink-500/30'}`}
      >
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
      </button>
    </label>
  );
}

function AiEngine({ backend, onKeyChange }: { backend: Backend | null; onKeyChange: () => void }) {
  const [draft, setDraft] = useState('');
  const [checking, setChecking] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [showOpenAi, setShowOpenAi] = useState(false);
  const saved = keyStore.get();
  const provider = keyStore.provider();

  const save = async () => {
    setChecking(true);
    setErr(null);
    const res = await validateKey(draft);
    setChecking(false);
    if (!res.ok) return setErr(res.error);
    keyStore.set(draft);
    setDraft('');
    onKeyChange();
  };

  return (
    <section id="ai-engine">
      <h3 className="eyebrow mb-3 flex items-center gap-1.5">
        <KeyRound size={12} /> Chatty’s brain
      </h3>
      <div className="rounded-3xl border-[1.5px] hairline p-4 space-y-3">
        {saved ? (
          <div className="flex items-center gap-3">
            <Check size={18} className="text-sage-500 shrink-0" />
            <div className="flex-1 text-sm">
              <div className="font-bold">Smart AI is on 🎉</div>
              <div className="text-xs text-muted">
                {provider === 'gemini' ? 'Google Gemini (free key)' : 'OpenAI (your key)'} ••••{saved.slice(-4)}
              </div>
            </div>
            <button
              className="text-xs text-muted hover:text-coral-400"
              onClick={() => {
                keyStore.clear();
                onKeyChange();
              }}
            >
              Remove
            </button>
          </div>
        ) : backend === 'server' ? (
          <p className="text-sm">
            <span className="font-bold">Smart AI is on</span> <span className="text-muted">via this server’s OpenAI key.</span>
          </p>
        ) : (
          <>
            <p className="text-sm leading-relaxed">
              Chatty is in <b>basic mode</b>: it uses ready-made replies, so it can’t really understand everything you say.
              <br />
              <b>Turn on smart AI and a natural, human-sounding voice for free</b> in about 2 minutes:
            </p>
            <ol className="text-sm space-y-2 list-none">
              <li className="flex gap-2">
                <span className="h-6 w-6 shrink-0 rounded-full bg-accent text-white grid place-items-center text-xs font-extrabold">1</span>
                <span>
                  Open{' '}
                  <a className="underline font-bold text-[rgb(var(--accent))]" href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">
                    Google AI Studio
                  </a>{' '}
                  and sign in with any Google (Gmail) account.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="h-6 w-6 shrink-0 rounded-full bg-accent text-white grid place-items-center text-xs font-extrabold">2</span>
                <span>Tap <b>Create API key</b>, then <b>Copy</b>. It’s free, with no card needed.</span>
              </li>
              <li className="flex gap-2">
                <span className="h-6 w-6 shrink-0 rounded-full bg-accent text-white grid place-items-center text-xs font-extrabold">3</span>
                <span>Paste it here and tap <b>Turn on</b>.</span>
              </li>
            </ol>
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (draft.trim()) void save();
              }}
            >
              <input
                type="password"
                autoComplete="off"
                spellCheck={false}
                className="field font-mono text-xs"
                placeholder={showOpenAi ? 'AIza… or sk-…' : 'Paste your key (AIza…)'}
                value={draft}
                onChange={(e) => {
                  setDraft(e.target.value);
                  setErr(null);
                }}
                aria-label="AI key"
              />
              <button className="btn-primary h-11 shrink-0" disabled={!draft.trim() || checking}>
                {checking ? <Loader2 size={14} className="animate-spin" /> : 'Turn on'}
              </button>
            </form>
            {checking && <p className="text-xs text-muted">Checking your key… this takes a few seconds.</p>}
            {err && <p className="text-xs text-coral-400">{err}</p>}
          </>
        )}
        <p className="text-[11px] text-muted leading-relaxed">
          Your key is saved only on this device and sent straight to Google or OpenAI, never to us. Google’s free keys have a daily limit; if it’s reached,
          Chatty switches to basic replies until it resets. Google may use free-tier chats to improve its products, so don’t share private details.
        </p>
        {!saved && (
          <details open={showOpenAi} onToggle={(e) => setShowOpenAi((e.target as HTMLDetailsElement).open)} className="text-[11px] text-muted">
            <summary className="cursor-pointer font-bold">Have an OpenAI key instead?</summary>
            <p className="mt-1 leading-relaxed">
              Paste it in the same box. OpenAI also gives a more natural voice and better listening, and charges your account roughly 5–10 US cents per 10-minute
              conversation. Get one at{' '}
              <a className="underline" href="https://platform.openai.com/api-keys" target="_blank" rel="noreferrer">
                platform.openai.com/api-keys
              </a>
              .
            </p>
          </details>
        )}
      </div>
    </section>
  );
}

const SAMPLE = "Hi! I'm Chatty. Let's practise speaking together. How was your day?";

/** Free human-sounding voice from Google, when a Google key is saved. */
function NaturalVoice({ lang, speed }: { lang: string; speed: number }) {
  const [voice, setVoice] = useState(geminiVoice());
  const [state, setState] = useState<'idle' | 'loading' | 'error'>('idle');
  const test = async () => {
    setState('loading');
    try {
      const blob = await geminiSpeech(SAMPLE, new AbortController().signal, lang);
      const a = new Audio(URL.createObjectURL(blob));
      a.playbackRate = speed;
      await a.play();
      setState('idle');
    } catch {
      setState('error');
    }
  };
  return (
    <div className="rounded-2xl border border-[rgb(var(--line))] p-3 mb-3">
      <div className="text-sm font-semibold mb-1">🎙️ Natural voice (free with your Google key)</div>
      <div className="flex gap-2">
        <select
          className="field appearance-none cursor-pointer"
          value={voice}
          onChange={(e) => {
            setVoice(e.target.value);
            setGeminiVoice(e.target.value);
            void test();
          }}
          aria-label="Natural voice"
        >
          {GEMINI_VOICES.map((v) => (
            <option key={v.id} value={v.id}>
              {v.label}
            </option>
          ))}
        </select>
        <button className="btn-ghost h-11 shrink-0" onClick={() => void test()} disabled={state === 'loading'} aria-label="Test natural voice">
          {state === 'loading' ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />} Test
        </button>
      </div>
      <p className="text-[11px] text-muted leading-relaxed mt-2">
        {state === 'error' || geminiVoiceResting()
          ? 'The free natural voice is resting (Google’s daily free limit). Chatty uses the device voice below until tomorrow.'
          : 'Chatty speaks with this human-sounding voice. Google’s free plan has a daily limit; after that, Chatty uses the device voice below until the next day.'}
      </p>
    </div>
  );
}

function VoicePicker({ prefs, onChange, backend }: { prefs: Preferences; onChange: (p: Partial<Preferences>) => void; backend: Backend | null }) {
  const lang = speechLang(prefs);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() => voicesFor(lang));
  useEffect(() => {
    const load = () => setVoices(voicesFor(lang));
    load();
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.addEventListener('voiceschanged', load);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', load);
  }, [lang]);
  if (!('speechSynthesis' in window)) return null;
  const current = voices.some((v) => v.name === prefs.voiceName) ? prefs.voiceName : '';
  const label = (v: SpeechSynthesisVoice) =>
    `${/natural|neural|premium|enhanced|siri|google/i.test(v.name) ? '⭐ ' : ''}${v.name.replace(/^(Microsoft|Google)\s+/, '').replace(/\s+Online \(Natural\)/, ' (Natural)')} · ${v.lang.replace('_', '-')}`;
  return (
    <section>
      <h3 className="eyebrow mb-3">Chatty’s voice</h3>
      {backend === 'gemini' && <NaturalVoice lang={lang} speed={prefs.speed} />}
      {backend === 'byok' || backend === 'server' ? (
        <p className="text-[11px] text-muted leading-relaxed mb-2">🎙️ Chatty speaks with OpenAI’s natural voice. The device voice below is only used as a backup.</p>
      ) : null}
      <div className="flex gap-2">
        <select
          className="field appearance-none cursor-pointer"
          value={current}
          onChange={(e) => {
            onChange({ voiceName: e.target.value });
            sayQuick(SAMPLE, lang, prefs.speed);
          }}
          aria-label="Chatty's voice"
        >
          <option value="">✨ Best voice on this device</option>
          {voices.map((v) => (
            <option key={v.name} value={v.name}>
              {label(v)}
            </option>
          ))}
        </select>
        <button className="btn-ghost h-11 shrink-0" onClick={() => sayQuick(SAMPLE, lang, prefs.speed)} aria-label="Test voice">
          <Play size={14} /> Test
        </button>
      </div>
      <p className="text-[11px] text-muted leading-relaxed mt-2">
        {backend !== 'gemini' && backend !== 'byok' && backend !== 'server' && (
          <>
            <b>Want a human-sounding voice for free?</b> Add your free Google key in “Chatty’s brain” below.{' '}
          </>
        )}
        Device voices: ⭐ ones sound the most natural. Robotic? On a computer, open Chatterbox in <b>Microsoft Edge</b> for its free
        “Natural” voices. On iPhone, go to Settings → Accessibility → Spoken Content → Voices → English and download an <b>Enhanced</b> voice. On Android,
        install <b>Speech Recognition &amp; Synthesis by Google</b>.
      </p>
    </section>
  );
}
