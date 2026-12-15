import { useEffect, useRef, useState } from 'react';
import { Eye, Languages, Volume2, Zap, BookmarkPlus, Check } from 'lucide-react';
import type { Correction, Message } from '../lib/types';
import { WordPopover, type WordTarget } from './WordPopover';

interface Props {
  messages: Message[];
  interim: string;
  listening: boolean;
  thinking: boolean;
  pureListening: boolean;
  onReplay: (m: Message) => void;
  onSaveCard: (front: string, back: string, note?: string) => boolean;
  /** Enables tap-a-word dictionary lookups (English only). */
  dictionary: boolean;
  accent: string;
}

export function Transcript({ messages, interim, listening, thinking, pureListening, onReplay, onSaveCard, dictionary, accent }: Props) {
  const end = useRef<HTMLDivElement>(null);
  const [word, setWord] = useState<WordTarget | null>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, interim, thinking]);

  return (
    <div className="space-y-4 pb-2" aria-live="polite">
      {messages.map((m) =>
        m.role === 'event' ? (
          <StageDirection key={m.id} text={m.text} />
        ) : m.role === 'ai' ? (
          <AiBubble key={m.id} m={m} hidden={pureListening} onReplay={() => onReplay(m)} onWord={dictionary ? setWord : undefined} />
        ) : (
          <UserBubble key={m.id} m={m} onSave={onSaveCard} />
        ),
      )}
      {listening && (
        <div className="flex justify-end animate-fade-up">
          <div className="max-w-[85%] rounded-2xl rounded-br-md px-4 py-2.5 text-[15px] border border-dashed hairline text-muted italic">
            {interim || 'Listening…'}
          </div>
        </div>
      )}
      {thinking && (
        <div className="flex animate-fade-up" aria-label="Chatterbox is thinking">
          <div className="panel rounded-3xl rounded-bl-lg px-4 py-3 flex gap-1">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-1.5 w-1.5 rounded-full bg-ink-400 animate-bounce" style={{ animationDelay: `${i * 0.12}s` }} />
            ))}
          </div>
        </div>
      )}
      <div ref={end} />
      {word && <WordPopover target={word} accent={accent} onClose={() => setWord(null)} onSave={onSaveCard} />}
    </div>
  );
}

function StageDirection({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-3 py-1 animate-fade-up">
      <span className="h-px flex-1 bg-[rgb(var(--line))]" />
      <span className="flex items-center gap-1.5 text-xs italic text-muted max-w-[80%] text-center">
        <Zap size={12} className="text-accent shrink-0" /> {text}
      </span>
      <span className="h-px flex-1 bg-[rgb(var(--line))]" />
    </div>
  );
}

/** Splits text into tappable words (keeps punctuation and spaces as plain text). */
function TappableText({ text, onWord }: { text: string; onWord: (t: WordTarget) => void }) {
  const parts = text.split(/([A-Za-z][A-Za-z'’-]*)/);
  return (
    <>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <button
            key={i}
            type="button"
            className="rounded-md hover:bg-[rgb(var(--accent)/0.15)] hover:text-accent focus-visible:bg-[rgb(var(--accent)/0.15)] transition-colors cursor-help"
            onClick={(e) => {
              const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
              onWord({ word: p.replace(/[’']s$/, '').replace(/’/g, "'"), x: r.left + r.width / 2, y: r.bottom });
            }}
          >
            {p}
          </button>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

function AiBubble({ m, hidden, onReplay, onWord }: { m: Message; hidden: boolean; onReplay: () => void; onWord?: (t: WordTarget) => void }) {
  const [peek, setPeek] = useState(false);
  const [showTr, setShowTr] = useState(false);
  const concealed = hidden && !peek;
  return (
    <div className="flex animate-in-left group" data-tour="bubble">
      <div className="max-w-[85%]">
        <div className="panel rounded-3xl rounded-bl-lg px-4 py-2.5 text-[15px] leading-relaxed">
          {concealed ? (
            <span className="flex items-center gap-3 text-muted text-sm">
              <span className="flex items-end gap-[3px] h-4" aria-hidden>
                {Array.from({ length: Math.min(18, Math.max(6, Math.round(m.text.length / 6))) }).map((_, i) => (
                  <span key={i} className="w-[3px] rounded-full bg-ink-400/60" style={{ height: `${30 + ((i * 37) % 70)}%` }} />
                ))}
              </span>
              <span className="italic">Listen closely</span>
            </span>
          ) : onWord ? (
            <TappableText text={m.text} onWord={onWord} />
          ) : (
            m.text
          )}
          {!concealed && showTr && m.translation && <div className="mt-1.5 pt-1.5 border-t hairline text-sm text-muted">{m.translation}</div>}
        </div>
        <div className="flex gap-1 mt-1 pl-1 opacity-70 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition">
          <IconBtn label="Replay" onClick={onReplay}>
            <Volume2 size={13} />
          </IconBtn>
          {hidden && (
            <IconBtn label={peek ? 'Hide text' : 'Peek at text'} onClick={() => setPeek((p) => !p)}>
              <Eye size={13} />
            </IconBtn>
          )}
          {m.translation && !concealed && (
            <IconBtn label={showTr ? 'Hide translation' : 'Translate'} onClick={() => setShowTr((s) => !s)}>
              <Languages size={13} />
            </IconBtn>
          )}
        </div>
      </div>
    </div>
  );
}

function UserBubble({ m, onSave }: { m: Message; onSave: Props['onSaveCard'] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col items-end animate-in-right">
      <div className="max-w-[85%] rounded-3xl rounded-br-lg px-4 py-2.5 text-[15px] leading-relaxed text-white bg-[linear-gradient(135deg,rgb(var(--accent)),#b98cff)] shadow-[0_6px_18px_-8px_rgb(var(--accent)/.7)]">
        {m.text}
      </div>
      {m.correction && (
        <>
          <button
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className="mt-1.5 inline-flex items-center gap-1 rounded-full px-2.5 h-6 text-[11px] font-bold border border-[rgb(var(--accent)/0.4)] text-accent transition hover:scale-105 animate-pop bg-[linear-gradient(110deg,rgb(var(--accent)/0.08)_35%,rgb(var(--accent)/0.28)_50%,rgb(var(--accent)/0.08)_65%)] bg-[length:200%_100%] [animation:pop_.35s_cubic-bezier(.2,.9,.3,1.3)_both,shimmer_3s_linear_infinite]"
          >
            ✨ Natural Upgrade
          </button>
          {open && <UpgradeCard c={m.correction} onSave={onSave} />}
        </>
      )}
    </div>
  );
}

function UpgradeCard({ c, onSave }: { c: Correction; onSave: Props['onSaveCard'] }) {
  const [saved, setSaved] = useState(false);
  return (
    <div className="mt-2 w-full max-w-[85%] panel rounded-3xl p-4 text-sm animate-pop">
      <div className="grid gap-2.5">
        <div>
          <div className="eyebrow mb-0.5">What you said</div>
          <div className="text-muted line-through decoration-coral-400/60">{c.original}</div>
        </div>
        <div>
          <div className="eyebrow mb-0.5">How a native says it</div>
          <div className="font-semibold">{c.upgrade}</div>
        </div>
        {c.explanation && <div className="text-xs text-muted leading-relaxed border-t hairline pt-2">{c.explanation}</div>}
      </div>
      <button
        className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-accent disabled:opacity-60"
        disabled={saved}
        onClick={() => setSaved(onSave(c.upgrade, c.original, c.explanation) || true)}
      >
        {saved ? <Check size={13} /> : <BookmarkPlus size={13} />} {saved ? 'Saved to flashcards' : 'Save to flashcards'}
      </button>
    </div>
  );
}

function IconBtn({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} aria-label={label} title={label} className="h-7 w-7 grid place-items-center rounded-full text-muted hover:bg-ink-500/10 hover:text-[rgb(var(--fg))] transition">
      {children}
    </button>
  );
}
