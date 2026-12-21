import { useEffect, useState } from 'react';
import { Confetti } from './Confetti';
import { BookmarkPlus, Check, Clock, MessageSquareQuote, RotateCcw, Target, Type, X, Hash } from 'lucide-react';
import type { Recap } from '../lib/types';
import { formatDuration } from '../lib/stats';

interface Props {
  recap: Recap;
  scenarioTitle: string;
  onClose: () => void;
  onAgain: () => void;
  onSaveAll: () => number;
  /** "Better than last time" lines. */
  wins?: string[];
}

export function RecapModal({ recap, scenarioTitle, onClose, onAgain, onSaveAll, wins }: Props) {
  const [saved, setSaved] = useState<number | null>(null);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 grid place-items-end sm:place-items-center" role="dialog" aria-modal="true" aria-label="Chatterbox Recap">
      {recap.turns > 0 && <Confetti />}
      <div className="absolute inset-0 bg-ink-950/60 backdrop-blur-sm animate-fade-up" onClick={onClose} />
      <div className="relative w-full sm:max-w-xl max-h-[92vh] overflow-y-auto scrollbar-thin panel rounded-t-[2rem] sm:rounded-[2rem] shadow-2xl animate-pop">
        <div className="px-6 pt-6 pb-5 border-b hairline relative overflow-hidden">
          <div className="absolute -top-16 -right-10 h-48 w-48 rounded-full bg-[rgb(var(--accent)/0.18)] blur-3xl" aria-hidden />
          <button className="absolute top-4 right-4 btn-ghost h-9 w-9 px-0" onClick={onClose} aria-label="Close recap">
            <X size={16} />
          </button>
          <div className="eyebrow">Chatterbox Recap {recap.turns > 0 ? '· Nice work! 🎉' : ''}</div>
          <h2 className="font-display text-2xl font-semibold mt-1 pr-10 leading-tight">{scenarioTitle}</h2>
        </div>

        <div className="p-6 space-y-6">
          {wins && wins.length > 0 && (
            <div className="rounded-3xl p-4 bg-sage-400/15 border-[1.5px] border-sage-400/40 space-y-1 animate-fade-up">
              <div className="eyebrow !text-sage-500 mb-1">Compared with last time</div>
              {wins.map((w) => (
                <div key={w} className="text-sm font-semibold">{w}</div>
              ))}
            </div>
          )}
          <div className="grid grid-cols-3 gap-2">
            <Stat icon={<Clock size={14} />} label="Speaking time" value={recap.speakingMs ? formatDuration(recap.speakingMs) : '—'} />
            <Stat icon={<Type size={14} />} label="Words spoken" value={recap.words} />
            <Stat icon={<Hash size={14} />} label="Unique words" value={recap.uniqueWords} />
          </div>

          {recap.bestLine && (
            <section className="animate-fade-up" style={{ animationDelay: '.25s' }}>
              <h3 className="eyebrow mb-2 flex items-center gap-1.5">
                <MessageSquareQuote size={12} /> Best line you said
              </h3>
              <blockquote className="font-display text-xl leading-snug border-l-2 border-[rgb(var(--accent))] pl-4">“{recap.bestLine.quote}”</blockquote>
              <p className="text-xs text-muted mt-2 pl-4">{recap.bestLine.why}</p>
            </section>
          )}

          {recap.upgrades.length > 0 && (
            <section className="animate-fade-up" style={{ animationDelay: '.4s' }}>
              <h3 className="eyebrow mb-2">Top vocabulary upgrades</h3>
              <ol className="space-y-2">
                {recap.upgrades.map((u, i) => (
                  <li key={i} className="flex gap-3 rounded-xl border hairline p-3">
                    <span className="font-display text-lg text-accent leading-none mt-0.5 w-4">{i + 1}</span>
                    <div className="text-sm min-w-0">
                      {u.instead && u.instead !== '—' && <div className="text-muted text-xs line-through decoration-ink-400/50">{u.instead}</div>}
                      <div className="font-semibold">{u.try}</div>
                      {u.translation && <div className="text-xs text-muted mt-0.5">{u.translation}</div>}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {recap.focus && (
            <section className="rounded-2xl p-4 bg-[rgb(var(--accent)/0.08)] border border-[rgb(var(--accent)/0.25)] animate-fade-up" style={{ animationDelay: '.55s' }}>
              <h3 className="eyebrow mb-1.5 flex items-center gap-1.5">
                <Target size={12} /> Focus pattern for next time
              </h3>
              <div className="font-semibold">{recap.focus.pattern}</div>
              <div className="text-sm font-mono mt-1.5">{recap.focus.example}</div>
              <p className="text-sm text-muted mt-1.5">{recap.focus.tip}</p>
            </section>
          )}

          {recap.turns === 0 && <p className="text-sm text-muted">You didn’t say anything this time — next round, just one sentence counts.</p>}
        </div>

        <div className="px-6 pb-6 flex flex-col-reverse sm:flex-row gap-2">
          <button className="btn-ghost flex-1" onClick={onAgain}>
            <RotateCcw size={14} /> Go again
          </button>
          <button
            className="btn-primary flex-1"
            disabled={saved !== null || recap.upgrades.length === 0}
            onClick={() => setSaved(onSaveAll())}
          >
            {saved !== null ? <Check size={15} /> : <BookmarkPlus size={15} />}
            {saved !== null ? `Saved ${saved} phrase${saved === 1 ? '' : 's'}` : 'Save phrases to flashcards'}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Animates a number from 0 up to `to` (ease-out, ~0.9s). */
function CountUp({ to }: { to: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return setN(to);
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / 900);
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <>{n}</>;
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <div className="rounded-xl border hairline p-3">
      <div className="text-muted flex items-center gap-1.5 text-[11px] font-medium">
        {icon} <span className="truncate">{label}</span>
      </div>
      <div className="font-display text-2xl font-semibold mt-1 tabular-nums">{typeof value === 'number' ? <CountUp to={value} /> : value}</div>
    </div>
  );
}
