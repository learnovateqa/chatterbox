import { useEffect, useRef } from 'react';
import type { OrbState } from '../lib/types';

const LABEL: Record<OrbState, string> = {
  idle: 'Ready',
  listening: 'Listening',
  thinking: 'Thinking',
  speaking: 'Speaking',
};

const HUE: Record<OrbState, [number, number, number]> = {
  idle: [138, 135, 125],
  listening: [127, 200, 169],
  thinking: [160, 150, 255],
  speaking: [245, 177, 76],
};

/** Canvas orb: a soft, breathing blob whose edge reacts to live audio level. */
export function Orb({ state, level, size = 240 }: { state: OrbState; level: () => number; size?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext('2d')!;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = size * dpr;
    c.height = size * dpr;
    ctx.scale(dpr, dpr);
    let raf = 0;
    let lv = 0;
    const col: [number, number, number] = [...HUE.idle];
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const draw = (tms: number) => {
      const t = tms / 1000;
      const s = stateRef.current;
      lv += (level() - lv) * 0.25;
      const target = HUE[s];
      for (let i = 0; i < 3; i++) col[i] += (target[i] - col[i]) * 0.08;
      const [r, g, b] = col.map(Math.round);
      const cx = size / 2;
      const base = size * 0.27;
      ctx.clearRect(0, 0, size, size);

      // glow
      const glow = ctx.createRadialGradient(cx, cx, base * 0.4, cx, cx, size / 2);
      glow.addColorStop(0, `rgba(${r},${g},${b},${0.22 + lv * 0.35})`);
      glow.addColorStop(1, `rgba(${r},${g},${b},0)`);
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, size, size);

      // rings (thinking = orbiting arcs)
      if (s === 'thinking' && !reduce) {
        ctx.lineWidth = 2;
        for (let k = 0; k < 3; k++) {
          ctx.strokeStyle = `rgba(${r},${g},${b},${0.5 - k * 0.12})`;
          ctx.beginPath();
          const a = t * (1.6 + k * 0.7) + k * 2;
          ctx.arc(cx, cx, base * (1.25 + k * 0.16), a, a + Math.PI * 0.6);
          ctx.stroke();
        }
      }

      // blob
      const amp = (reduce ? 0 : 1) * (s === 'idle' ? 0.02 : 0.035) + lv * 0.22;
      const breathe = reduce ? 0 : Math.sin(t * 1.4) * 0.025;
      ctx.beginPath();
      const N = 96;
      for (let i = 0; i <= N; i++) {
        const a = (i / N) * Math.PI * 2;
        const n = Math.sin(a * 3 + t * 2.1) * 0.5 + Math.sin(a * 5 - t * 1.7) * 0.3 + Math.sin(a * 2 + t * 0.9) * 0.2;
        const rad = base * (1 + breathe + n * amp);
        const x = cx + Math.cos(a) * rad;
        const y = cx + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      const fill = ctx.createRadialGradient(cx - base * 0.35, cx - base * 0.4, base * 0.1, cx, cx, base * 1.2);
      fill.addColorStop(0, `rgba(${Math.min(255, r + 70)},${Math.min(255, g + 70)},${Math.min(255, b + 70)},1)`);
      fill.addColorStop(1, `rgba(${r},${g},${b},0.92)`);
      ctx.fillStyle = fill;
      ctx.fill();
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [level, size]);

  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <canvas ref={ref} style={{ width: size, height: size }} aria-hidden />
      <span className="sr-only" role="status" aria-live="polite">
        {LABEL[state]}
      </span>
    </div>
  );
}

export function OrbLabel({ state }: { state: OrbState }) {
  const dot: Record<OrbState, string> = {
    idle: 'bg-ink-400',
    listening: 'bg-sage-400',
    thinking: 'bg-[#a096ff]',
    speaking: 'bg-amber-400',
  };
  return (
    <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[.18em] text-muted">
      <span className={`h-1.5 w-1.5 rounded-full ${dot[state]} ${state !== 'idle' ? 'animate-pulse' : ''}`} />
      {LABEL[state]}
    </div>
  );
}
