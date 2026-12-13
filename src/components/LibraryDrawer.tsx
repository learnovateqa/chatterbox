import { useState } from 'react';
import { useEffect } from 'react';
import { BookmarkPlus, Check, RotateCw, Trash2, Volume2 } from 'lucide-react';
import { BUSINESS_PHRASEBOOK } from '../lib/phrasebook';
import type { Flashcard, SessionRecord } from '../lib/types';
import { bcp47, langName, VIBES } from '../lib/catalog';
import { formatDuration } from '../lib/stats';
import { Drawer } from './Drawer';

interface Props {
  open: boolean;
  onClose: () => void;
  sessions: SessionRecord[];
  cards: Flashcard[];
  onDeleteCard: (id: string) => void;
  onOpenSession: (s: SessionRecord) => void;
  onClearHistory: () => void;
  onSaveCard: (front: string, back: string, note?: string) => boolean;
  accent: string;
  initialTab?: 'cards' | 'history' | 'phrases';
}

export function LibraryDrawer({ open, onClose, sessions, cards, onDeleteCard, onOpenSession, onClearHistory, onSaveCard, accent, initialTab = 'cards' }: Props) {
  const [tab, setTab] = useState<'cards' | 'history' | 'phrases'>(initialTab);
  useEffect(() => {
    if (open) setTab(initialTab);
  }, [open, initialTab]);
  return (
    <Drawer open={open} onClose={onClose} title="Your library">
      <div className="flex gap-1 mb-5">
        <button className="chip" aria-pressed={tab === 'cards'} onClick={() => setTab('cards')}>
          Flashcards · {cards.length}
        </button>
        <button className="chip" aria-pressed={tab === 'history'} onClick={() => setTab('history')}>
          Sessions · {sessions.length}
        </button>
        <button className="chip" aria-pressed={tab === 'phrases'} onClick={() => setTab('phrases')}>
          💼 Phrasebook
        </button>
      </div>

      {tab === 'phrases' ? (
        <Phrasebook accent={accent} onSave={onSaveCard} saved={new Set(cards.map((c) => c.front.toLowerCase()))} />
      ) : tab === 'cards' ? (
        cards.length === 0 ? (
          <Empty text="Save Natural Upgrades or recap phrases and they’ll land here for review." />
        ) : (
          <div className="grid gap-2">
            {cards.map((c) => (
              <FlipCard key={c.id} card={c} onDelete={() => onDeleteCard(c.id)} />
            ))}
          </div>
        )
      ) : sessions.length === 0 ? (
        <Empty text="Finished sessions and their recaps will show up here." />
      ) : (
        <div className="space-y-2">
          {sessions.map((s) => (
            <button key={s.id} onClick={() => onOpenSession(s)} className="w-full text-left rounded-xl border hairline p-3.5 hover:bg-ink-500/5 transition">
              <div className="flex items-center justify-between gap-2">
                <div className="text-sm font-semibold truncate">{s.scenarioTitle}</div>
                <div className="text-[11px] text-muted shrink-0">{new Date(s.startedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</div>
              </div>
              <div className="text-xs text-muted mt-1">
                {langName(s.prefs.targetLang)} · {s.prefs.level} · {VIBES.find((v) => v.id === s.prefs.vibe)?.name} ·{' '}
                {s.recap.words} words{s.recap.speakingMs ? ` · ${formatDuration(s.recap.speakingMs)}` : ''}
              </div>
            </button>
          ))}
          <button className="text-xs text-muted hover:text-coral-400 mt-3" onClick={() => confirm('Delete all session history?') && onClearHistory()}>
            Clear history
          </button>
        </div>
      )}
    </Drawer>
  );
}

function FlipCard({ card, onDelete }: { card: Flashcard; onDelete: () => void }) {
  const [flipped, setFlipped] = useState(false);
  const say = () => {
    if (!('speechSynthesis' in window)) return;
    const u = new SpeechSynthesisUtterance(card.front);
    u.lang = bcp47(card.lang);
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  };
  return (
    <div className="rounded-xl border hairline p-3.5 group">
      <button className="w-full text-left" onClick={() => setFlipped((f) => !f)} aria-label={flipped ? 'Show phrase' : 'Show details'}>
        {!flipped ? (
          <div className="font-semibold text-[15px]">{card.front}</div>
        ) : (
          <div className="text-sm space-y-1">
            {card.back && card.back !== '—' && <div className="text-muted line-through decoration-ink-400/50">{card.back}</div>}
            {card.note && <div className="text-muted text-xs">{card.note}</div>}
          </div>
        )}
      </button>
      <div className="flex items-center gap-1 mt-2 text-muted">
        <span className="text-[10px] uppercase tracking-wider flex-1">{langName(card.lang)}</span>
        <button className="h-7 w-7 grid place-items-center rounded-full hover:bg-ink-500/10" onClick={say} aria-label="Hear it">
          <Volume2 size={13} />
        </button>
        <button className="h-7 w-7 grid place-items-center rounded-full hover:bg-ink-500/10" onClick={() => setFlipped((f) => !f)} aria-label="Flip">
          <RotateCw size={13} />
        </button>
        <button className="h-7 w-7 grid place-items-center rounded-full hover:bg-coral-400/10 hover:text-coral-400" onClick={onDelete} aria-label="Delete card">
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="text-sm text-muted rounded-xl border border-dashed hairline p-6 text-center">{text}</p>;
}

function Phrasebook({ accent, onSave, saved }: { accent: string; onSave: Props['onSaveCard']; saved: Set<string> }) {
  const [, force] = useState(0);
  const say = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    const u = new SpeechSynthesisUtterance(text.replace(/…/g, ''));
    u.lang = accent;
    u.rate = 0.9;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  };
  return (
    <div className="space-y-6">
      <p className="text-sm text-muted">Business English you can use in your next meeting. Tap 🔊 to hear it, then try it in a 💼 Business scene.</p>
      {BUSINESS_PHRASEBOOK.map((g) => (
        <section key={g.title}>
          <h3 className="font-display text-base font-semibold mb-2">
            {g.emoji} {g.title}
          </h3>
          <ul className="space-y-1.5">
            {g.phrases.map(([p, note]) => {
              const isSaved = saved.has(p.toLowerCase());
              return (
                <li key={p} className="flex items-center gap-2 rounded-2xl border-[1.5px] hairline px-3 py-2">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold">{p}</div>
                    <div className="text-xs text-muted">{note}</div>
                  </div>
                  <button className="h-8 w-8 grid place-items-center rounded-full hover:bg-ink-500/10 text-muted hover:text-accent" onClick={() => say(p)} aria-label={`Hear "${p}"`}>
                    <Volume2 size={14} />
                  </button>
                  <button
                    className="h-8 w-8 grid place-items-center rounded-full hover:bg-ink-500/10 text-muted hover:text-accent disabled:text-sage-500"
                    disabled={isSaved}
                    onClick={() => {
                      onSave(p, '—', note);
                      force((n) => n + 1);
                    }}
                    aria-label={isSaved ? 'Saved' : `Save "${p}" to flashcards`}
                  >
                    {isSaved ? <Check size={14} /> : <BookmarkPlus size={14} />}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
