import { useMemo } from 'react';

const COLORS = ['#ff8fc4', '#b98cff', '#8cc4ff', '#86dfbd', '#ffd86b', '#ff8a80'];

/** One-shot celebratory confetti burst (pure CSS, ~2.5s). Hidden for reduced-motion users. */
export function Confetti({ pieces = 70 }: { pieces?: number }) {
  const bits = useMemo(
    () =>
      Array.from({ length: pieces }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.6,
        dur: 1.8 + Math.random() * 1.4,
        dx: `${(Math.random() - 0.5) * 30}vw`,
        rot: `${(Math.random() - 0.5) * 1080}deg`,
        w: 6 + Math.random() * 6,
        h: 8 + Math.random() * 10,
        color: COLORS[i % COLORS.length],
        round: Math.random() > 0.6,
      })),
    [pieces],
  );
  return (
    <div className="pointer-events-none fixed inset-0 z-[60] overflow-hidden motion-reduce:hidden" aria-hidden>
      {bits.map((b, i) => (
        <span
          key={i}
          className="absolute top-0 animate-confetti"
          style={
            {
              left: `${b.left}%`,
              width: b.w,
              height: b.round ? b.w : b.h,
              background: b.color,
              borderRadius: b.round ? '999px' : '3px',
              animationDuration: `${b.dur}s`,
              animationDelay: `${b.delay}s`,
              animationFillMode: 'both',
              animationTimingFunction: 'cubic-bezier(.2,.6,.4,1)',
              '--dx': b.dx,
              '--rot': b.rot,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
