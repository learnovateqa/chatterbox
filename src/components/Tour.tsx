import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { Mascot } from './Logo';

export interface TourStep {
  target: string; // data-tour value
  title: string;
  text: string;
}

const KEY = 'chatterbox:tour-done';
export const tourDone = () => {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return true;
  }
};
const markDone = () => {
  try {
    localStorage.setItem(KEY, '1');
  } catch {
    /* ignore */
  }
};

/** The first visible element for a data-tour target (controls exist twice: desktop + mobile). */
function findTarget(name: string): HTMLElement | null {
  const all = Array.from(document.querySelectorAll<HTMLElement>(`[data-tour="${name}"]`));
  return all.find((el) => el.offsetParent !== null && el.getBoundingClientRect().width > 0) ?? null;
}

/** Chatty's step-by-step coach marks: highlights one control at a time with a friendly tip. */
export function Tour({ steps, onClose }: { steps: TourStep[]; onClose: () => void }) {
  const [i, setI] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const available = steps.filter((s) => findTarget(s.target));
  const step = available[i];

  const finish = useCallback(() => {
    markDone();
    onClose();
  }, [onClose]);

  useLayoutEffect(() => {
    if (!step) return;
    const el = findTarget(step.target);
    if (!el) return;
    el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    el.classList.add('tour-spot');
    const update = () => setRect(el.getBoundingClientRect());
    update();
    const t = setTimeout(update, 350); // after smooth scroll
    window.addEventListener('resize', update);
    return () => {
      clearTimeout(t);
      el.classList.remove('tour-spot');
      window.removeEventListener('resize', update);
    };
  }, [step]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finish();
      if (e.key === 'ArrowRight') i < available.length - 1 ? setI(i + 1) : finish();
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [i, available.length, finish]);

  if (!step || !rect) return null;

  const W = Math.min(320, window.innerWidth - 24);
  const spaceAbove = rect.top;
  const placeAbove = spaceAbove > 220 || spaceAbove > window.innerHeight - rect.bottom;
  const left = Math.max(12, Math.min(rect.left + rect.width / 2 - W / 2, window.innerWidth - W - 12));
  const style = placeAbove ? { left, bottom: window.innerHeight - rect.top + 18 } : { left, top: rect.bottom + 18 };
  const last = i === available.length - 1;

  return (
    <div className="fixed inset-0 z-[55] pointer-events-none" role="dialog" aria-label="Quick tour">
      <div key={i} className="pointer-events-auto absolute panel rounded-[1.75rem] p-4 animate-pop shadow-2xl" style={{ ...style, width: W }}>
        <div className="flex gap-3">
          <div className="shrink-0 -mt-1">
            <Mascot size={44} bob />
          </div>
          <div className="min-w-0">
            <div className="font-display text-lg font-semibold leading-tight">{step.title}</div>
            <p className="text-sm text-muted mt-1 leading-relaxed">{step.text}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 mt-4">
          <div className="flex gap-1.5 flex-1" aria-label={`Step ${i + 1} of ${available.length}`}>
            {available.map((_, d) => (
              <span key={d} className={`h-1.5 rounded-full transition-all ${d === i ? 'w-5 bg-accent' : 'w-1.5 bg-ink-500/25'}`} />
            ))}
          </div>
          <button className="text-xs font-bold text-muted hover:text-[rgb(var(--fg))] px-2" onClick={finish}>
            Skip
          </button>
          <button className="btn-primary h-9" onClick={() => (last ? finish() : setI(i + 1))} autoFocus>
            {last ? "Let's talk! 🎉" : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
}
