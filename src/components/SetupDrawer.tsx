import { useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import type { LangCode, Preferences } from '../lib/types';
import { CUSTOM_SCENARIO_ID, LANGUAGES, LEVELS, SCENARIOS, VIBES } from '../lib/catalog';
import { Drawer } from './Drawer';

interface Props {
  open: boolean;
  prefs: Preferences;
  onChange: (p: Partial<Preferences>) => void;
  onClose: () => void;
  onStart: () => void;
  inSession: boolean;
}

export function SetupDrawer({ open, prefs, onChange, onClose, onStart, inSession }: Props) {
  const initialTab = SCENARIOS.find((s) => s.id === prefs.scenarioId)?.category === 'practical' ? 'practical' : 'playful';
  const [tab, setTab] = useState<'practical' | 'playful'>(initialTab);
  const sameLang = prefs.targetLang === prefs.nativeLang;

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Quick-start"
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
        <section className="grid grid-cols-2 gap-3">
          <LangSelect label="I want to speak" value={prefs.targetLang} onChange={(v) => onChange({ targetLang: v })} />
          <LangSelect label="I already speak" value={prefs.nativeLang} onChange={(v) => onChange({ nativeLang: v })} />
          {sameLang && <p className="col-span-2 text-xs text-coral-400">Pick two different languages for translations to make sense.</p>}
        </section>

        <section>
          <h3 className="eyebrow mb-3">Level</h3>
          <div className="grid grid-cols-6 gap-1 p-1 rounded-xl panel" role="radiogroup" aria-label="CEFR level">
            {LEVELS.map((l) => (
              <button
                key={l.id}
                role="radio"
                aria-checked={prefs.level === l.id}
                onClick={() => onChange({ level: l.id })}
                className={`h-10 rounded-lg text-sm font-semibold transition ${prefs.level === l.id ? 'bg-accent text-ink-950' : 'hover:bg-ink-500/10'}`}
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
                  className={`text-left rounded-xl p-3 border transition ${on ? 'border-[rgb(var(--accent))] bg-[rgb(var(--accent)/0.08)]' : 'hairline hover:bg-ink-500/5'}`}
                >
                  <div className="text-lg leading-none mb-2" aria-hidden>{v.emoji}</div>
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
            <div className="flex gap-1">
              {(['practical', 'playful'] as const).map((t) => (
                <button key={t} className="chip h-7" aria-pressed={tab === t} onClick={() => setTab(t)}>
                  {t === 'practical' ? 'Practical' : 'Playful / Improv'}
                </button>
              ))}
            </div>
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
                  className={`w-full text-left rounded-xl px-4 py-3 border transition flex items-start gap-3 ${on ? 'border-[rgb(var(--accent))] bg-[rgb(var(--accent)/0.08)]' : 'hairline hover:bg-ink-500/5'}`}
                >
                  <span className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${on ? 'bg-accent' : 'bg-ink-500/30'}`} />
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

function LangSelect({ label, value, onChange }: { label: string; value: LangCode; onChange: (v: LangCode) => void }) {
  return (
    <label className="block">
      <span className="eyebrow block mb-2">{label}</span>
      <select className="field appearance-none cursor-pointer" value={value} onChange={(e) => onChange(e.target.value as LangCode)}>
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code}>
            {l.name} · {l.native}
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
