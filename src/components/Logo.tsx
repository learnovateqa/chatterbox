export function Logo({ live = false }: { live?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 select-none" aria-label="Chatterbox">
      <span className="relative grid place-items-center h-8 w-8 rounded-[10px] rounded-bl-[3px] bg-ink-900 dark:bg-ink-100 shadow-sm">
        <span className="flex items-center gap-[2px] h-4" aria-hidden>
          {[0.45, 0.8, 1, 0.7, 0.4].map((h, i) => (
            <span
              key={i}
              className={`w-[2.5px] rounded-full bg-amber-400 origin-center ${live ? 'animate-bar' : ''}`}
              style={{ height: `${h * 100}%`, animationDelay: `${i * 0.12}s`, animationDuration: `${0.9 + i * 0.13}s` }}
            />
          ))}
        </span>
      </span>
      <span className="font-display text-[19px] font-semibold tracking-tight">Chatterbox</span>
    </div>
  );
}
