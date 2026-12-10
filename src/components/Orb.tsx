import { useEffect, useRef } from 'react';
import type { OrbState } from '../lib/types';

const LABEL: Record<OrbState, string> = {
  idle: 'Ready when you are',
  listening: 'Listening…',
  thinking: 'Thinking…',
  speaking: 'Talking',
};

const HUE: Record<OrbState, [number, number, number]> = {
  idle: [196, 168, 240],
  listening: [134, 223, 189],
  thinking: [140, 196, 255],
  speaking: [255, 143, 196],
};

/** Canvas orb: a soft, breathing blob character ("Chatty") whose body and face react to live audio. */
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

      drawFace(ctx, s, cx, cx + base * breathe * 2, base, t, lv, reduce);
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

const FACE = '#3b2c4d';

function drawFace(ctx: CanvasRenderingContext2D, s: OrbState, cx: number, cy: number, base: number, t: number, lv: number, reduce: boolean) {
  const ex = base * 0.34;
  const ey = cy - base * 0.08;
  const er = base * (s === 'listening' ? 0.13 : 0.11);
  // Blink for ~140ms every ~3.6s (not while listening: wide-eyed attention).
  const blinkPhase = (t + 0.7) % 3.6;
  const open = reduce || s === 'listening' ? 1 : blinkPhase < 0.14 ? 0.12 : 1;
  // Pupils wander while thinking, glance up while listening.
  const lookX = s === 'thinking' && !reduce ? Math.sin(t * 2.4) * er * 0.45 : 0;
  const lookY = s === 'thinking' ? -er * 0.35 : s === 'listening' ? -er * 0.15 : 0;

  // cheeks
  ctx.fillStyle = `rgba(255, 105, 165, ${0.35 + lv * 0.3})`;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + side * base * 0.55, cy + base * 0.16, base * 0.13, base * 0.075, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // eyes
  for (const side of [-1, 1]) {
    const x = cx + side * ex + lookX;
    const y = ey + lookY;
    ctx.fillStyle = FACE;
    ctx.beginPath();
    ctx.ellipse(x, y, er * 0.85, er * open, 0, 0, Math.PI * 2);
    ctx.fill();
    if (open > 0.5) {
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(x + er * 0.3, y - er * 0.35, er * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x - er * 0.25, y + er * 0.35, er * 0.13, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // mouth
  const my = cy + base * 0.24;
  ctx.strokeStyle = FACE;
  ctx.fillStyle = FACE;
  ctx.lineWidth = Math.max(2, base * 0.045);
  ctx.lineCap = 'round';
  if (s === 'speaking') {
    const h = base * (0.05 + Math.min(1, lv) * 0.2);
    ctx.beginPath();
    ctx.ellipse(cx, my, base * 0.11, h, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff7eb6';
    ctx.beginPath();
    ctx.ellipse(cx, my + h * 0.45, base * 0.065, h * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (s === 'thinking') {
    ctx.beginPath();
    ctx.ellipse(cx + base * 0.06, my, base * 0.05, base * 0.045, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const w = s === 'listening' ? 0.16 : 0.13;
    ctx.beginPath();
    ctx.moveTo(cx - base * w, my - base * 0.02);
    ctx.quadraticCurveTo(cx, my + base * (s === 'listening' ? 0.17 : 0.12), cx + base * w, my - base * 0.02);
    ctx.stroke();
  }
}

export function OrbLabel({ state }: { state: OrbState }) {
  const dot: Record<OrbState, string> = {
    idle: 'bg-[#c4a8f0]',
    listening: 'bg-sage-400',
    thinking: 'bg-sky-400',
    speaking: 'bg-amber-400',
  };
  return (
    <div className="inline-flex items-center gap-2 text-sm font-bold text-muted rounded-full panel px-3 h-8 !shadow-none">
      <span className={`h-1.5 w-1.5 rounded-full ${dot[state]} ${state !== 'idle' ? 'animate-pulse' : ''}`} />
      {LABEL[state]}
    </div>
  );
}
