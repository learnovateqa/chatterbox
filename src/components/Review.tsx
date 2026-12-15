import { useMemo, useState } from 'react';
import { ArrowLeft, PartyPopper, Volume2 } from 'lucide-react';
import type { Flashcard } from '../lib/types';
import { dueCards, grade, nextLabel, type Grade } from '../lib/srs';
import { Confetti } from './Confetti';

/** Flashcard practice: see the phrase, say it out loud, reveal, then grade. */
export function Review({ cards, accent, onUpdate, onExit }: {
  cards: Flashcard[];
  accent: string;
  onUpdate: (c: Flashcard) => void;
  onExit: () => void;
}) {
  // Freeze the queue at the start so graded cards don't reshuffle mid-session.
  const [queue, setQueue] = useState(() => dueCards(cards).sort((a, b) => (a.due ?? 0) - (b.due ?? 0)).map((c) => c.id));
  const [shown, setShown] = useState(false);
  const [done, setDone] = useState(0);
  const byId = useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards]);
  const card = queue.length ? byId.get(queue[0]) : undefined;

  const say = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    const u = new SpeechSynthesisUtterance(text.replace(/…|→/g, ' '));
    u.lang = accent;
    u.rate = 0.9;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  };

  const answer = (g: Grade) => {
    if (!card) return;
    onUpdate(grade(card, g));
    setShown(false);
    setDone((n) => n + 1);
    // "Again" puts the card back at the end of today's queue.
    setQueue((q) => (g === 'again' ? [...q.slice(1), q[0]] : q.slice(1)));
  };

  const hasBack = card && card.back && card.back !== '—';

  return (
    <div className="animate-fade-up">
      <div className="flex items-center gap-2 mb-4">
        <button className="btn-ghost h-8 px-3 text-xs" onClick={onExit}>
          <ArrowLeft size={13} /> Back
        </button>
        <span className="flex-1" />
        <span className="text-xs font-bold text-muted">
          {done} done · {queue.length} left
        </span>
      </div>

      {!card ? (
        <div className="text-center py-10 animate-pop">
          {done > 0 && <Confetti pieces={50} />}
          <PartyPopper className="mx-auto text-accent animate-wiggle" size={36} />
          <div className="font-display text-xl font-semibold mt-3">All caught up!</div>
          <p className="text-sm text-muted mt-1">
            {done ? `You reviewed ${done} card${done === 1 ? '' : 's'}. ` : ''}New reviews will appear when they’re due.
          </p>
          <button className="btn-primary mt-5" onClick={onExit}>
            Done
          </button>
        </div>
      ) : (
        <div key={card.id + done} className="panel rounded-[2rem] p-6 text-center animate-in-right">
          <div className="eyebrow mb-3">Say it out loud, then check</div>
          <div className="font-display text-2xl font-semibold leading-snug">{card.front}</div>
          <button className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-accent" onClick={() => say(card.front)}>
            <Volume2 size={14} /> Hear it
          </button>

          {!shown ? (
            <button className="btn-primary w-full mt-6" onClick={() => setShown(true)}>
              Show meaning
            </button>
          ) : (
            <>
              <div className="mt-5 pt-4 border-t hairline text-sm space-y-1.5 text-left animate-pop">
                {hasBack && (
                  <div>
                    <span className="eyebrow mr-1.5">Instead of</span>
                    <span className="text-muted">{card.back}</span>
                  </div>
                )}
                {card.note && <div className="text-muted leading-relaxed">{card.note}</div>}
                {!hasBack && !card.note && <div className="text-muted">Use it in a sentence about your own life.</div>}
              </div>
              <div className="grid grid-cols-3 gap-2 mt-5">
                {(
                  [
                    ['again', '😅 Again', 'bg-coral-400/15 border-coral-400/40'],
                    ['good', '🙂 Good', 'bg-sky-400/15 border-sky-400/40'],
                    ['easy', '😎 Easy', 'bg-sage-400/15 border-sage-400/40'],
                  ] as const
                ).map(([g, label, cls]) => (
                  <button key={g} onClick={() => answer(g)} className={`rounded-2xl border-[1.5px] py-2.5 transition hover:-translate-y-0.5 ${cls}`}>
                    <div className="text-sm font-extrabold">{label}</div>
                    <div className="text-[10px] text-muted font-semibold">{nextLabel(card, g)}</div>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
