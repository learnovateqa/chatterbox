/** Chatty, the Chatterbox mascot: a little speech bubble with a face. */
export function Mascot({ size = 34, talking = false }: { size?: number; talking?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden className={talking ? 'animate-wiggle' : ''}>
      <defs>
        <linearGradient id="cb-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff9ccb" />
          <stop offset="1" stopColor="#b98cff" />
        </linearGradient>
      </defs>
      <path d="M20 4c9.4 0 16 5.8 16 13.5S29.4 31 20 31c-1.6 0-3.1-.2-4.5-.5L8 35l1.6-6.5C6 26 4 22 4 17.5 4 9.8 10.6 4 20 4z" fill="url(#cb-g)" />
      <circle cx="14.5" cy="16.5" r="2.2" fill="#3b2c4d" />
      <circle cx="25.5" cy="16.5" r="2.2" fill="#3b2c4d" />
      <circle cx="15.2" cy="15.8" r=".7" fill="#fff" />
      <circle cx="26.2" cy="15.8" r=".7" fill="#fff" />
      <ellipse cx="11" cy="21" rx="2.4" ry="1.4" fill="#ff6fa8" opacity=".55" />
      <ellipse cx="29" cy="21" rx="2.4" ry="1.4" fill="#ff6fa8" opacity=".55" />
      {talking ? <ellipse cx="20" cy="22" rx="2.6" ry="2.2" fill="#3b2c4d" /> : <path d="M17 21.2q3 2.8 6 0" stroke="#3b2c4d" strokeWidth="1.8" fill="none" strokeLinecap="round" />}
    </svg>
  );
}

export function Logo({ live = false }: { live?: boolean }) {
  return (
    <div className="flex items-center gap-2 select-none" aria-label="Chatterbox">
      <Mascot talking={live} />
      <span className="font-display text-[22px] font-semibold tracking-tight">
        Chatter<span className="text-accent">box</span>
      </span>
    </div>
  );
}
