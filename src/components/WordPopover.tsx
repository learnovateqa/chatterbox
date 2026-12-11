import { useEffect, useRef, useState } from 'react';
import { BookmarkPlus, Check, Loader2, Volume2, X } from 'lucide-react';

/** Free English dictionary (no key needed): https://dictionaryapi.dev */
const DICT = 'https://api.dictionaryapi.dev/api/v2/entries/en/';
const cache = new Map<string, Entry | null>();

interface Entry {
  word: string;
  phonetic?: string;
  senses: { pos: string; def: string; example?: string }[];
}

async function lookup(word: string): Promise<Entry | null> {
  const key = word.toLowerCase();
  if (cache.has(key)) return cache.get(key)!;
  try {
    const r = await fetch(DICT + encodeURIComponent(key));
    if (!r.ok) {
      cache.set(key, null);
      return null;
    }
    type Api = { word: string; phonetic?: string; phonetics?: { text?: string }[]; meanings: { partOfSpeech: string; definitions: { definition: string; example?: string }[] }[] }[];
    const data = (await r.json()) as Api;
    const first = data[0];
    const senses = data
      .flatMap((d) => d.meanings)
      .slice(0, 3)
      .map((m) => ({ pos: m.partOfSpeech, def: m.definitions[0]?.definition ?? '', example: m.definitions.find((d) => d.example)?.example }));
    const entry: Entry = { word: first.word, phonetic: first.phonetic ?? first.phonetics?.find((p) => p.text)?.text, senses };
    cache.set(key, entry);
    return entry;
  } catch {
    return null; // offline: don't cache, allow retry
  }
}

export interface WordTarget {
  word: string;
  x: number;
  y: number;
}

export function WordPopover({ target, accent, onClose, onSave }: {
  target: WordTarget;
  accent: string;
  onClose: () => void;
  onSave: (front: string, back: string, note?: string) => boolean;
}) {
  const [entry, setEntry] = useState<Entry | null | undefined>(undefined);
  const [saved, setSaved] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let alive = true;
    setEntry(undefined);
    setSaved(false);
    lookup(target.word).then((e) => alive && setEntry(e));
    return () => {
      alive = false;
    };
  }, [target.word]);

  useEffect(() => {
    const away = (e: PointerEvent) => ref.current && !ref.current.contains(e.target as Node) && onClose();
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    setTimeout(() => window.addEventListener('pointerdown', away), 0);
    window.addEventListener('keydown', esc);
    return () => {
      window.removeEventListener('pointerdown', away);
      window.removeEventListener('keydown', esc);
    };
  }, [onClose]);

  const say = () => {
    if (!('speechSynthesis' in window)) return;
    const u = new SpeechSynthesisUtterance(target.word);
    u.lang = accent;
    u.rate = 0.85;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  };

  const W = 300;
  const left = Math.max(12, Math.min(target.x - W / 2, window.innerWidth - W - 12));
  const below = target.y + 16 + 230 < window.innerHeight;
  const style = below ? { left, top: target.y + 16 } : { left, bottom: window.innerHeight - target.y + 16 };

  return (
    <div ref={ref} role="dialog" aria-label={`Meaning of ${target.word}`} className="fixed z-50 panel rounded-3xl p-4 animate-pop" style={{ ...style, width: W }}>
      <div className="flex items-start gap-2">
        <div className="flex-1 min-w-0">
          <div className="font-display text-xl font-semibold leading-tight">{entry?.word ?? target.word}</div>
          {entry?.phonetic && <div className="text-xs text-muted font-mono">{entry.phonetic}</div>}
        </div>
        <button onClick={say} aria-label="Hear it" className="h-8 w-8 grid place-items-center rounded-full bg-[rgb(var(--accent)/0.12)] text-accent">
          <Volume2 size={15} />
        </button>
        <button onClick={onClose} aria-label="Close" className="h-8 w-8 grid place-items-center rounded-full text-muted hover:bg-ink-500/10">
          <X size={14} />
        </button>
      </div>
      <div className="mt-3 text-sm space-y-2 max-h-48 overflow-y-auto scrollbar-thin">
        {entry === undefined && (
          <div className="flex items-center gap-2 text-muted">
            <Loader2 size={14} className="animate-spin" /> Looking it up…
          </div>
        )}
        {entry === null && <div className="text-muted">No dictionary entry found — it might be a name, a phrase or a typo.</div>}
        {entry?.senses.map((s, i) => (
          <div key={i}>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-accent">{s.pos}</span>
            <div className="leading-snug">{s.def}</div>
            {s.example && <div className="text-xs text-muted italic mt-0.5">“{s.example}”</div>}
          </div>
        ))}
      </div>
      {entry && (
        <button
          className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-accent disabled:opacity-60"
          disabled={saved}
          onClick={() => setSaved(onSave(entry.word, entry.senses[0]?.def ?? '', entry.phonetic) || true)}
        >
          {saved ? <Check size={13} /> : <BookmarkPlus size={13} />} {saved ? 'Saved to flashcards' : 'Save word'}
        </button>
      )}
    </div>
  );
}
