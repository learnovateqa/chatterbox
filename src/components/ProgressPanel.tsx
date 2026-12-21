import type { Cefr, SessionRecord } from '../lib/types';
import { pctChange, progressPoints, readyToLevelUp, repeatMistakes, trend, type SessionPoint } from '../lib/progress';
import { formatDuration } from '../lib/stats';
import { LEVELS } from '../lib/catalog';

export function ProgressPanel({ sessions, level, onLevelUp }: { sessions: SessionRecord[]; level: Cefr; onLevelUp?: (l: Cefr) => void }) {
  const points = progressPoints(sessions);
  if (points.length === 0)
    return (
      <div className="text-center py-10 px-4">
        <div className="text-4xl mb-3" aria-hidden>📈</div>
        <p className="text-sm text-muted">Finish a conversation (tap End) and your progress will appear here.</p>
      </div>
    );

  const t = trend(points);
  const mistakes = repeatMistakes(sessions);
  const total = points.reduce((s, p) => s + p.speakingMs, 0);
  const words = points.reduce((s, p) => s + p.words, 0);
  const idx = LEVELS.findIndex((l) => l.id === level);
  const next = LEVELS[idx + 1]?.id;
  const recent = points.slice(-10);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-2">
        <Stat label="Conversations" value={String(points.length)} />
        <Stat label="Words spoken" value={words.toLocaleString()} />
        <Stat label="Talking time" value={total ? formatDuration(total) : '—'} />
      </div>

      {t ? (
        <div className="space-y-2">
          <h4 className="eyebrow">Then vs now</h4>
          <Compare emoji="🗣️" label="Words per answer" from={t.wordsPerTurn[0]} to={t.wordsPerTurn[1]} fmt={(n) => n.toFixed(1)} goodWhenUp
            tip="Longer answers mean more fluency. Try adding a reason: “…because…”." />
          <Compare emoji="✅" label="Sentences with nothing to fix" from={t.accuracy[0] * 100} to={t.accuracy[1] * 100} fmt={(n) => `${Math.round(n)}%`} goodWhenUp points
            tip="Read your ✨ Natural Upgrades and save them as flashcards." />
          <Compare emoji="📚" label="Different words used" from={t.uniqueWords[0]} to={t.uniqueWords[1]} fmt={(n) => String(Math.round(n))} goodWhenUp
            tip="Tap words in the chat to learn new ones." />
        </div>
      ) : (
        <p className="text-sm text-muted rounded-2xl border-[1.5px] hairline p-3">🌱 Do one more conversation to compare your first sessions with your latest ones.</p>
      )}

      <div>
        <h4 className="eyebrow mb-2">Words per answer, last {recent.length} conversations</h4>
        <Bars points={recent} />
      </div>

      {mistakes.length > 0 && (
        <div className="space-y-2">
          <h4 className="eyebrow">Mistakes that keep coming back</h4>
          {mistakes.map((m) => (
            <div key={m.explanation} className="rounded-2xl border-[1.5px] hairline p-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted line-through decoration-coral-400/70">{m.example.said}</span>
                <span className="chip !h-6 shrink-0">×{m.count}</span>
              </div>
              <div className="font-bold">{m.example.better}</div>
              <div className="text-xs text-muted mt-0.5">{m.explanation}</div>
            </div>
          ))}
        </div>
      )}

      {next && readyToLevelUp(points) && (
        <div className="rounded-3xl p-4 bg-sage-400/15 border-[1.5px] border-sage-400/40 flex items-center gap-3">
          <span className="text-2xl" aria-hidden>🚀</span>
          <div className="flex-1 text-sm">
            <b>You might be ready for {next}!</b> <span className="text-muted">Your recent answers are long and mostly correct.</span>
          </div>
          {onLevelUp && (
            <button className="btn-primary shrink-0" onClick={() => onLevelUp(next)}>
              Try {next}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border-[1.5px] hairline p-3 text-center">
      <div className="font-display text-xl font-semibold tabular-nums">{value}</div>
      <div className="text-[11px] text-muted font-bold">{label}</div>
    </div>
  );
}

function Compare({ emoji, label, from, to, fmt, goodWhenUp, points, tip }: {
  emoji: string; label: string; from: number; to: number; fmt: (n: number) => string; goodWhenUp: boolean; points?: boolean; tip: string;
}) {
  const diff = points ? Math.round(to - from) : pctChange(from, to);
  const better = goodWhenUp ? diff > 0 : diff < 0;
  const same = diff === 0;
  return (
    <div className="rounded-2xl border-[1.5px] hairline p-3 flex items-center gap-3">
      <span className="text-xl" aria-hidden>{emoji}</span>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-bold">{label}</div>
        <div className="text-xs text-muted tabular-nums">
          {fmt(from)} → <b className="text-[rgb(var(--fg))]">{fmt(to)}</b>
          {!better && !same && <span> · {tip}</span>}
        </div>
      </div>
      <span className={`chip !h-7 shrink-0 tabular-nums ${same ? '' : better ? '!bg-sage-400/20 !border-sage-400/50' : '!bg-butter-300/25 !border-butter-400/50'}`}>
        {same ? 'same' : `${diff > 0 ? '+' : ''}${diff}${points ? ' pts' : '%'}`} {better ? '🎉' : ''}
      </span>
    </div>
  );
}

function Bars({ points }: { points: SessionPoint[] }) {
  const max = Math.max(6, ...points.map((p) => p.wordsPerTurn));
  return (
    <div className="flex items-end gap-1.5 h-28 rounded-2xl border-[1.5px] hairline p-3" role="img"
      aria-label={`Words per answer: ${points.map((p) => p.wordsPerTurn.toFixed(1)).join(', ')}`}>
      {points.map((p, i) => (
        <div key={p.at} className="flex-1 flex flex-col items-center justify-end h-full gap-1">
          <span className="text-[10px] text-muted tabular-nums">{p.wordsPerTurn.toFixed(0)}</span>
          <div
            className="w-full max-w-8 rounded-t-lg bg-[linear-gradient(180deg,rgb(var(--accent)),#b98cff)] origin-bottom animate-pop"
            style={{ height: `${Math.max(6, (p.wordsPerTurn / max) * 100)}%`, animationDelay: `${i * 0.05}s` }}
          />
        </div>
      ))}
    </div>
  );
}
