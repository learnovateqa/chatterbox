import { useState } from 'react';
import { ArrowRight, Sparkles, KeyRound, Loader2, Check } from 'lucide-react';
import { keyStore, validateKey } from '../ai/openaiClient';
import type { Backend } from '../hooks/useBackend';
import type { LangCode, Preferences } from '../lib/types';
import { ACCENTS, CUSTOM_SCENARIO_ID, LANGUAGES, LEVELS, NATIVE_LANGUAGES, SCENARIOS, VIBES } from '../lib/catalog';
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
  const saved = keyStore.get();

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
    <section>
      <h3 className="eyebrow mb-3 flex items-center gap-1.5">
        <KeyRound size={12} /> AI engine
      </h3>
      <div className="rounded-xl border hairline p-4 space-y-3">
        {saved ? (
          <div className="flex items-center gap-3">
            <Check size={16} className="text-sage-500 shrink-0" />
            <div className="flex-1 text-sm">
              <div className="font-medium">Full AI is on</div>
              <div className="text-xs text-muted">Using your OpenAI key ••••{saved.slice(-4)}</div>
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
            <span className="font-medium">Full AI is on</span> <span className="text-muted">via this server’s OpenAI key.</span>
          </p>
        ) : (
          <>
            <p className="text-sm text-muted leading-relaxed">
              You’re on the free <span className="text-[rgb(var(--fg))] font-medium">offline demo</span> (canned replies). Paste an OpenAI API key for real,
              unscripted AI conversations, natural voices and smarter corrections.
            </p>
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
                placeholder="sk-…"
                value={draft}
                onChange={(e) => {
                  setDraft(e.target.value);
                  setErr(null);
                }}
                aria-label="OpenAI API key"
              />
              <button className="btn-primary h-11 shrink-0" disabled={!draft.trim() || checking}>
                {checking ? <Loader2 size={14} className="animate-spin" /> : 'Save'}
              </button>
            </form>
            {err && <p className="text-xs text-coral-400">{err}</p>}
          </>
        )}
        <p className="text-[11px] text-muted leading-relaxed">
          Your key is stored only in this browser and sent directly to OpenAI — never to us. OpenAI bills usage to your account — roughly 5–10 US cents per
          10-minute conversation. Get a key at{' '}
          <a className="underline" href="https://platform.openai.com/api-keys" target="_blank" rel="noreferrer">
            platform.openai.com/api-keys
          </a>
          .
        </p>
      </div>
    </section>
  );
}
