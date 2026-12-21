import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Square, Zap, LifeBuoy, EyeOff, Eye, Keyboard, Send, X, Volume2, Flame, Radio, Loader2, AlertTriangle } from 'lucide-react';
import type { Preferences, Speed } from '../lib/types';
import type { StudioApi } from '../hooks/useStudio';
import { Orb, OrbLabel } from './Orb';
import { Tour, tourDone, type TourStep } from './Tour';
import { Transcript } from './Transcript';
import { AudioError } from '../audio';
import { speechLang } from '../lib/catalog';

interface Props {
  studio: StudioApi;
  prefs: Preferences;
  onPrefs: (p: Partial<Preferences>) => void;
  scenarioTitle: string;
  onEnd: () => void;
  onSaveCard: (front: string, back: string, note?: string) => boolean;
  /** Ready-made replies only (no AI key yet). */
  basicMode?: boolean;
  onOpenAi?: () => void;
}

const SPEEDS: { v: Speed; label: string }[] = [
  { v: 0.8, label: '0.8×' },
  { v: 1, label: '1.0×' },
  { v: 1.15, label: '1.15×' },
];

const isTyping = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);

export function Studio({ studio, prefs, onPrefs, scenarioTitle, onEnd, onSaveCard, basicMode, onOpenAi }: Props) {
  const [basicHidden, setBasicHidden] = useState(false);
  const { orb } = studio;
  const [typing, setTyping] = useState(!studio.canSpeak);
  const [draft, setDraft] = useState('');
  const holding = useRef(false);
  const busy = orb === 'thinking' || studio.ending;
  const [touring, setTouring] = useState(false);
  // First conversation ever: once Chatty has said hello, start the guided tour.
  const hasAi = studio.messages.some((m) => m.role === 'ai');
  useEffect(() => {
    if (!hasAi || tourDone()) return;
    const t = setTimeout(() => setTouring(true), 1200);
    return () => clearTimeout(t);
  }, [hasAi]);
  const tourSteps: TourStep[] = [
    {
      target: 'talk',
      title: '🎤 Talk to Chatty',
      text: prefs.handsFree
        ? 'Tap this button and just start talking. Chatty waits until you finish.'
        : 'Hold this button while you speak, then let go. Or tap it once, speak, and tap again when you finish. Chatty answers out loud.',
    },
    { target: 'type', title: '⌨️ Prefer typing?', text: 'Tap Type to write your answer instead — perfect for quiet places.' },
    { target: 'lifeline', title: '🛟 Stuck for words?', text: 'Tap Lifeline and Chatty suggests 3 things you could say next.' },
    ...(prefs.targetLang === 'en'
      ? [{ target: 'bubble', title: '👆 Tap any word', text: 'Tap a word in Chatty’s messages to see what it means and hear how to say it.' }]
      : []),
    { target: 'curveball', title: '⚡ Feeling brave?', text: 'Throw a curveball for a surprise plot twist. Great improv practice!' },
    { target: 'end', title: '🎉 Finish anytime', text: 'Tap End to get your recap: your best line, new words to learn and your progress.' },
  ];
  const [twist, setTwist] = useState<string | null>(null);
  useEffect(() => {
    if (!studio.curveball) return;
    setTwist(studio.curveball);
    const t = setTimeout(() => setTwist(null), 7000);
    return () => clearTimeout(t);
  }, [studio.curveball]);

  // Spacebar = push-to-talk (hold), or toggle in hands-free mode.
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || isTyping(e.target) || document.querySelector('[role="dialog"]')) return;
      e.preventDefault();
      if (e.repeat || holding.current) return;
      holding.current = true;
      if (prefs.handsFree) studio.toggleHandsFreeListening();
      else studio.pressTalk();
    };
    const up = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || !holding.current) return;
      e.preventDefault();
      holding.current = false;
      if (!prefs.handsFree) studio.releaseTalk();
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [prefs.handsFree, studio]);

  const submit = () => {
    if (!draft.trim()) return;
    studio.sendText(draft);
    setDraft('');
  };

  return (
    <div className="mx-auto w-full max-w-6xl flex-1 min-h-0 grid lg:grid-cols-[minmax(340px,420px)_1fr] gap-4 lg:gap-6 px-4 sm:px-6 pb-4 animate-screen-in">
      {/* ---------- Stage ---------- */}
      <section className="flex flex-col items-center lg:justify-center gap-3 lg:gap-5 lg:py-6 min-h-0">
        <div className="w-full flex items-center justify-between lg:justify-center gap-3 lg:flex-col">
          <div className="min-w-0 lg:text-center">
            <div className="eyebrow">Now playing</div>
            <div className="font-display text-base lg:text-xl font-semibold truncate max-w-[60vw] lg:max-w-none">{scenarioTitle}</div>
          </div>
          <button className="btn-ghost h-9 shrink-0 lg:hidden" data-tour="end" onClick={onEnd} disabled={studio.ending}>
            {studio.ending ? <Loader2 size={14} className="animate-spin" /> : <Square size={12} />} End
          </button>
        </div>

        <div className="hidden lg:block">
          <Orb state={orb} level={studio.level} size={260} />
        </div>
        <div className="lg:hidden -my-4">
          <Orb state={orb} level={studio.level} size={150} />
        </div>
        <OrbLabel state={orb} />
        {twist && (
          <div className="w-full max-w-sm flex items-start gap-2.5 rounded-xl px-3.5 py-2.5 bg-[rgb(var(--accent)/0.1)] border border-[rgb(var(--accent)/0.3)] animate-pop" role="status">
            <Zap size={14} className="text-accent mt-0.5 shrink-0" />
            <div className="text-sm">
              <span className="eyebrow block text-accent">Plot twist</span>
              <span className="italic">{twist}</span>
            </div>
          </div>
        )}

        <div className="hidden lg:flex flex-col items-center gap-4 w-full">
          <TalkControls studio={studio} prefs={prefs} busy={busy} holding={holding} />
          <SecondaryControls prefs={prefs} onPrefs={onPrefs} />
          <button className="btn-ghost mt-2" data-tour="end" onClick={onEnd} disabled={studio.ending || studio.messages.length < 2}>
            {studio.ending ? <Loader2 size={14} className="animate-spin" /> : <Square size={12} />} End session & recap
          </button>
        </div>
      </section>

      {/* ---------- Transcript column ---------- */}
      <section className="flex flex-col min-h-0 panel rounded-[2rem] overflow-hidden">
        <div className="flex items-center gap-2 px-4 sm:px-5 h-14 border-b hairline shrink-0">
          <div className="eyebrow flex-1">Transcript</div>
          <button className="chip h-8 w-8 justify-center !px-0" onClick={() => setTouring(true)} title="Show me how it works" aria-label="Show me how it works">
            ?
          </button>
          <button
            className="chip"
            aria-pressed={prefs.pureListening}
            onClick={() => onPrefs({ pureListening: !prefs.pureListening })}
            title="Hide Chatterbox's text so you train your ear"
          >
            {prefs.pureListening ? <EyeOff size={13} /> : <Eye size={13} />}
            <span className="hidden sm:inline">{prefs.pureListening ? 'Pure listening' : 'Hide text'}</span>
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto scrollbar-thin px-4 sm:px-5 py-5">
          <Transcript
            messages={studio.messages}
            interim={studio.interim}
            listening={orb === 'listening'}
            thinking={orb === 'thinking' && !studio.ending}
            pureListening={prefs.pureListening}
            onReplay={studio.replay}
            onSaveCard={onSaveCard}
            dictionary={prefs.targetLang === 'en'}
            accent={speechLang(prefs)}
          />
        </div>

        {/* Overlays: errors, bold move, hints */}
        <div className="px-4 sm:px-5 space-y-2 empty:hidden">
          {studio.error && <ErrorBanner error={studio.error} onClose={studio.clearError} onType={() => setTyping(true)} />}
          {studio.notice && (
            <div className="flex items-start gap-2.5 rounded-2xl px-3.5 py-2.5 bg-sky-400/15 border-[1.5px] border-sky-400/40 text-sm animate-pop" role="status">
              <span aria-hidden>👂</span>
              <span className="flex-1">{studio.notice}</span>
            </div>
          )}
          {basicMode && !basicHidden && studio.messages.filter((m) => m.role === 'user').length >= 1 && (
            <div className="flex items-start gap-2.5 rounded-2xl px-3.5 py-2.5 bg-butter-300/20 border-[1.5px] border-butter-400/50 text-sm animate-pop">
              <span aria-hidden>💡</span>
              <div className="flex-1">
                <b>Chatty is in basic mode</b> and can only use ready-made replies.{' '}
                <button className="font-bold underline text-[rgb(var(--accent))]" onClick={onOpenAi}>
                  Turn on free smart AI
                </button>{' '}
                so it really understands you.
              </div>
              <button onClick={() => setBasicHidden(true)} aria-label="Dismiss" className="text-muted hover:text-[rgb(var(--fg))]">
                <X size={14} />
              </button>
            </div>
          )}
          {studio.boldMove && (
            <div className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 border border-dashed border-[rgb(var(--accent)/0.5)] animate-pop">
              <Flame size={15} className="text-accent shrink-0" />
              <div className="flex-1 text-sm">
                <span className="font-semibold">Bold move · </span>
                <span className="text-muted">{studio.boldMove}</span>
              </div>
              <button className="text-xs text-muted hover:text-[rgb(var(--fg))]" onClick={studio.skipBoldMove}>
                Skip
              </button>
            </div>
          )}
          {studio.hints && (
            <div className="rounded-xl panel p-3 animate-pop">
              <div className="flex items-center justify-between mb-2">
                <div className="eyebrow flex items-center gap-1.5">
                  <LifeBuoy size={12} /> Lifeline — you could say
                </div>
                <button onClick={studio.dismissHints} aria-label="Close lifeline" className="text-muted hover:text-[rgb(var(--fg))]">
                  <X size={14} />
                </button>
              </div>
              <ul className="space-y-1.5">
                {studio.hints.map((h, i) => (
                  <li key={i} className="flex items-start gap-2 group">
                    <button
                      aria-label={`Hear "${h.phrase}"`}
                      className="mt-0.5 h-6 w-6 grid place-items-center rounded-full text-muted hover:text-accent shrink-0"
                      onClick={() => studio.replay({ id: 'hint', role: 'ai', text: h.phrase, at: 0 })}
                    >
                      <Volume2 size={13} />
                    </button>
                    <div className="text-sm">
                      <div className="font-medium">{h.phrase}</div>
                      {h.translation && <div className="text-xs text-muted">{h.translation}</div>}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Toolbar */}
        <div className="px-3 sm:px-4 pt-3 pb-3 flex flex-wrap items-center gap-2 border-t hairline mt-3">
          <button className="chip" data-tour="curveball" onClick={studio.throwCurveball} disabled={busy || !studio.started}>
            <Zap size={13} /> <span className="sm:hidden">Curveball</span><span className="hidden sm:inline">Throw a curveball</span>
          </button>
          <button className="chip" data-tour="lifeline" onClick={studio.requestHints} disabled={studio.hintsLoading || !studio.started}>
            {studio.hintsLoading ? <Loader2 size={13} className="animate-spin" /> : <LifeBuoy size={13} />} <span className="sm:hidden">Lifeline</span><span className="hidden sm:inline">Need a lifeline</span>
          </button>
          <span className="flex-1" />
          <button className="chip" data-tour="type" aria-pressed={typing} onClick={() => setTyping((t) => !t)} title="Type instead of speaking">
            <Keyboard size={13} />
            <span className="hidden sm:inline">Type</span>
          </button>
        </div>

        {typing && (
          <form
            className="flex gap-2 px-3 sm:px-4 pb-3"
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            <input
              className="field rounded-full"
              placeholder="Type your reply…"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              disabled={busy}
              autoFocus
            />
            <button className="btn-primary h-11 w-11 px-0 shrink-0" aria-label="Send" disabled={busy || !draft.trim()}>
              <Send size={16} />
            </button>
          </form>
        )}

        {/* Mobile controls */}
        <div className="lg:hidden border-t hairline px-4 py-4 flex flex-col items-center gap-3">
          <TalkControls studio={studio} prefs={prefs} busy={busy} holding={holding} compact />
          <SecondaryControls prefs={prefs} onPrefs={onPrefs} />
        </div>
      </section>
      {touring && <Tour steps={tourSteps} onClose={() => setTouring(false)} />}
    </div>
  );
}

function TalkControls({ studio, prefs, busy, holding, compact }: {
  studio: StudioApi;
  prefs: Preferences;
  busy: boolean;
  holding: React.MutableRefObject<boolean>;
  compact?: boolean;
}) {
  const listening = studio.orb === 'listening';
  const disabled = !studio.canSpeak || busy;
  // It's the learner's turn: the partner has spoken and is now waiting.
  const yourTurn = !disabled && studio.orb === 'idle' && studio.messages.at(-1)?.role === 'ai';
  const size = compact ? 'h-16 w-16' : 'h-20 w-20';
  // A quick tap keeps the mic open until the next tap — easier than holding on a phone.
  const [latched, setLatched] = useState(false);
  const downAt = useRef(0);
  useEffect(() => {
    if (!listening) setLatched(false);
  }, [listening]);

  const ptt = {
    onPointerDown: (e: React.PointerEvent) => {
      if (disabled) return;
      if (latched && listening) {
        setLatched(false);
        studio.releaseTalk();
        return;
      }
      (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
      holding.current = true;
      downAt.current = performance.now();
      studio.pressTalk();
    },
    onPointerUp: () => {
      if (!holding.current) return;
      holding.current = false;
      if (performance.now() - downAt.current < 400) {
        setLatched(true);
        return;
      }
      studio.releaseTalk();
    },
    onPointerCancel: () => {
      holding.current = false;
      studio.releaseTalk();
    },
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative grid place-items-center" data-tour="talk">
        {/* Sound-wave rings while listening; a soft "your turn" pulse when it's the learner's go. */}
        {listening &&
          [0, 0.6, 1.2].map((d) => (
            <span key={d} className={`absolute ${size} rounded-full bg-sage-400 animate-ring`} style={{ animationDelay: `${d}s` }} aria-hidden />
          ))}
        {yourTurn && <span className={`absolute ${size} rounded-full bg-[rgb(var(--accent))] animate-ring`} style={{ animationDuration: '2.4s' }} aria-hidden />}
      <button
        {...(prefs.handsFree ? { onClick: studio.toggleHandsFreeListening } : ptt)}
        disabled={disabled}
        aria-pressed={listening}
        aria-label={!studio.canSpeak ? 'Voice input unavailable' : prefs.handsFree ? (listening ? 'Stop listening' : 'Start hands-free listening') : latched && listening ? 'Send' : 'Hold or tap to talk'}
        className={`relative ${size} rounded-full grid place-items-center transition touch-none select-none disabled:opacity-40
          ${yourTurn ? 'animate-breathe' : ''} ${listening ? 'bg-sage-400 text-white scale-110 shadow-[0_0_0_10px_rgba(134,223,189,.25)]' : 'text-white hover:scale-[1.06] hover:-rotate-3 shadow-[0_8px_0_-1px_rgb(var(--accent)/.35),0_14px_30px_-10px_rgb(var(--accent)/.8)] bg-[linear-gradient(135deg,rgb(var(--accent)),#b98cff)]'}`}
      >
        {!studio.canSpeak ? <MicOff size={24} /> : prefs.handsFree ? <Radio size={24} /> : <Mic size={24} />}
      </button>
      </div>
      <div className="text-xs text-muted text-center">
        {!studio.canSpeak
          ? 'Speaking needs Chrome, Edge or Safari. You can type here.'
          : prefs.handsFree
            ? listening
              ? 'Hands-free on · I’ll wait for you to finish'
              : 'Tap to listen · Space'
            : latched && listening
              ? '🎙️ Listening… tap again when you finish'
              : listening
                ? 'Listening… let go when you finish'
                : 'Hold to talk, or tap once · Space works too'}
      </div>
    </div>
  );
}

function SecondaryControls({ prefs, onPrefs }: { prefs: Preferences; onPrefs: (p: Partial<Preferences>) => void }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <button className="chip" aria-pressed={prefs.handsFree} onClick={() => onPrefs({ handsFree: !prefs.handsFree })} title="Auto-detect when you start and stop speaking">
        <Radio size={13} /> Hands-free
      </button>
      <div className="inline-flex rounded-full border hairline p-0.5" role="radiogroup" aria-label="Playback speed">
        {SPEEDS.map((s) => (
          <button
            key={s.v}
            role="radio"
            aria-checked={prefs.speed === s.v}
            onClick={() => onPrefs({ speed: s.v })}
            className={`h-7 px-2.5 rounded-full text-xs font-medium tabular-nums transition ${prefs.speed === s.v ? 'bg-[rgb(var(--fg))] text-[rgb(var(--bg))]' : 'text-muted hover:text-[rgb(var(--fg))]'}`}
          >
            {s.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function ErrorBanner({ error, onClose, onType }: { error: Error; onClose: () => void; onType: () => void }) {
  const code = error instanceof AudioError ? error.code : null;
  const copy =
    code === 'mic-blocked'
      ? { title: 'Microphone is blocked', body: 'Click the lock / mic icon in your address bar, allow microphone access, then try again. Or type your replies for now.' }
      : code === 'no-mic'
        ? { title: 'No microphone found', body: 'Plug one in (or check your system input settings) — or switch to typing.' }
        : code === 'unsupported'
          ? { title: 'Voice input isn’t supported here', body: 'Try Chrome, Edge or Safari for speech recognition. Typing works everywhere.' }
          : code === 'network'
            ? { title: 'Speech service unreachable', body: 'Your browser’s speech recognition needs a connection. Check it, or type instead.' }
            : { title: 'Something went sideways', body: error.message };
  return (
    <div className="flex items-start gap-3 rounded-xl px-3.5 py-3 border border-coral-400/40 bg-coral-400/10 animate-pop" role="alert">
      <AlertTriangle size={16} className="text-coral-400 mt-0.5 shrink-0" />
      <div className="flex-1 text-sm">
        <div className="font-semibold">{copy.title}</div>
        <div className="text-muted text-xs mt-0.5 leading-relaxed">{copy.body}</div>
        {code && (
          <button className="text-xs font-medium text-accent mt-1.5" onClick={onType}>
            Switch to typing →
          </button>
        )}
      </div>
      <button onClick={onClose} aria-label="Dismiss" className="text-muted hover:text-[rgb(var(--fg))]">
        <X size={14} />
      </button>
    </div>
  );
}
