import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Moon,
  SlidersHorizontal,
  Sun,
  Cpu,
  Globe,
} from "lucide-react";
import type { Flashcard, Preferences, Recap, SessionRecord } from "./lib/types";
import { DEFAULT_PREFS, storage, uid } from "./lib/storage";
import {
  langName,
  LEVELS,
  resolveScenario,
  SCENARIOS,
  speechLang,
  VIBES,
} from "./lib/catalog";
import { setPreferredVoice } from "./audio";
import {
  useBackend,
  smartAi,
  openaiAudio,
  type Backend,
} from "./hooks/useBackend";
import { practiceStreak } from "./lib/stats";
import { dueCards } from "./lib/srs";
import { useStudio } from "./hooks/useStudio";
import { useInstallPrompt } from "./hooks/useInstallPrompt";
import { Logo, Mascot } from "./components/Logo";
import { SetupDrawer } from "./components/SetupDrawer";
import { Studio } from "./components/Studio";
import { PronunciationPractice } from './components/PronunciationPractice';
import { TestPractice } from "./components/TestPractice";
import { RecapModal } from "./components/RecapModal";
import { sessionPoint, winsVsLastTime } from "./lib/progress";
import { LibraryDrawer } from "./components/LibraryDrawer";

export default function App() {
  const [prefs, setPrefs] = useState<Preferences>(() => {
    try {
      return storage.loadPrefs();
    } catch {
      return DEFAULT_PREFS;
    }
  });
  const [sessions, setSessions] = useState<SessionRecord[]>(() =>
    storage.loadSessions(),
  );
  const [cards, setCards] = useState<Flashcard[]>(() => storage.loadCards());
  const [setupOpen, setSetupOpen] = useState(() => storage.isFirstVisit());
  /** Open Settings scrolled to "Chatty's brain" (the free AI key). */
  const openAiSettings = () => {
    setSetupOpen(true);
    setTimeout(
      () =>
        document
          .getElementById("ai-engine")
          ?.scrollIntoView({ behavior: "smooth", block: "start" }),
      350,
    );
  };
  const [firstVisit] = useState(() => storage.isFirstVisit());
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [testOpen, setTestOpen] = useState(false);
  const [pronOpen, setPronOpen] = useState(false);
  const [libraryTab, setLibraryTab] = useState<
    "cards" | "history" | "phrases" | "progress"
  >("cards");
  const [recap, setRecap] = useState<{
    recap: Recap;
    title: string;
    fromHistory?: boolean;
    wins?: string[];
  } | null>(null);
  const [startedAt, setStartedAt] = useState(0);

  const [keyVersion, setKeyVersion] = useState(0);
  const backend = useBackend(keyVersion);
  const install = useInstallPrompt();
  const studio = useStudio(prefs, smartAi(backend), openaiAudio(backend));
  const scenario = useMemo(
    () => resolveScenario(prefs.scenarioId, prefs.customScenario),
    [prefs.scenarioId, prefs.customScenario],
  );

  const systemDark = useSystemDark();
  const isDark =
    prefs.theme === "dark" || (prefs.theme === "auto" && systemDark);
  useEffect(() => {
    storage.savePrefs(prefs);
  }, [prefs]);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);
  useEffect(() => storage.saveSessions(sessions), [sessions]);
  useEffect(() => setPreferredVoice(prefs.voiceName), [prefs.voiceName]);
  useEffect(() => storage.saveCards(cards), [cards]);

  const update = useCallback(
    (p: Partial<Preferences>) => setPrefs((prev) => ({ ...prev, ...p })),
    [],
  );

  const begin = () => {
    setSetupOpen(false);
    setRecap(null);
    setStartedAt(Date.now());
    void studio.start();
  };

  const cardsRef = useRef(cards);
  cardsRef.current = cards;
  const saveCard = useCallback(
    (front: string, back: string, note?: string) => {
      if (
        cardsRef.current.some(
          (c) => c.front.toLowerCase() === front.toLowerCase(),
        )
      )
        return false;
      const next = [
        {
          id: uid(),
          front,
          back,
          note,
          lang: prefs.targetLang,
          createdAt: Date.now(),
        },
        ...cardsRef.current,
      ];
      cardsRef.current = next;
      setCards(next);
      return true;
    },
    [prefs.targetLang],
  );

  const endSession = async () => {
    const r = await studio.end();
    if (!r) return;
    const record: SessionRecord = {
      id: uid(),
      startedAt: startedAt || Date.now(),
      endedAt: Date.now(),
      prefs: {
        targetLang: prefs.targetLang,
        nativeLang: prefs.nativeLang,
        level: prefs.level,
        vibe: prefs.vibe,
      },
      scenarioTitle: scenario.title,
      messages: studio.messages,
      recap: r,
    };
    if (r.turns > 0) setSessions((s) => [record, ...s]);
    const prev = sessions.find((s) => s.recap.turns > 0);
    setRecap({
      recap: r,
      title: scenario.title,
      wins:
        r.turns > 0 && prev
          ? winsVsLastTime(sessionPoint(prev), sessionPoint(record))
          : undefined,
    });
  };

  const closeRecap = () => {
    if (!recap?.fromHistory) studio.reset();
    setRecap(null);
  };

  const saveAllFromRecap = () => {
    if (!recap) return 0;
    let n = 0;
    for (const u of recap.recap.upgrades)
      if (saveCard(u.try, u.instead, u.translation)) n++;
    const f = recap.recap.focus;
    if (f) {
      // "wrong → right" examples become a card that shows the right version and keeps the wrong one on the back.
      const [wrong, right] = f.example.includes("→")
        ? f.example.split("→").map((x) => x.trim())
        : ["—", f.example];
      if (saveCard(right || f.example, wrong || "—", `${f.pattern}: ${f.tip}`))
        n++;
    }
    return n;
  };

  const vibe = VIBES.find((v) => v.id === prefs.vibe)!;
  const level = LEVELS.find((l) => l.id === prefs.level)!;

  return (
    <div className="h-full flex flex-col">
      <header className="shrink-0 sticky top-0 z-30 backdrop-blur-md bg-[rgb(var(--bg)/0.8)]">
        <div className="mx-auto max-w-6xl h-16 px-4 sm:px-6 flex items-center gap-2">
          <button
            onClick={() => !studio.started && setSetupOpen(false)}
            className="mr-auto"
            aria-label="Chatterbox home"
          >
            <Logo
              live={studio.orb === "speaking" || studio.orb === "listening"}
            />
          </button>
          {install && (
            <button
              className="chip h-9 mr-1"
              onClick={install}
              title="Install Chatterbox on this device"
            >
              📲 <span className="hidden sm:inline">Install app</span>
            </button>
          )}
          <EngineBadge backend={backend} onClick={openAiSettings} />
          <button
            className="btn-ghost h-9 w-9 px-0"
            onClick={() => {
              setLibraryTab("cards");
              setLibraryOpen(true);
            }}
            aria-label="Library: flashcards, history & phrasebook"
            title="Library"
          >
            <BookOpen size={16} />
          </button>
          <button
            className="btn-ghost h-9 w-9 px-0"
            onClick={() => setSetupOpen(true)}
            aria-label="Session settings"
            title="Settings"
          >
            <SlidersHorizontal size={16} />
          </button>
          <button
            className="btn-ghost h-9 w-9 px-0"
            onClick={() => update({ theme: isDark ? "light" : "dark" })}
            aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
            title={isDark ? "Light mode" : "Dark mode"}
          >
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </header>

      {studio.started ? (
        <Studio
          studio={studio}
          prefs={prefs}
          onPrefs={update}
          scenarioTitle={scenario.title}
          onEnd={endSession}
          onSaveCard={saveCard}
          basicMode={backend !== null && !smartAi(backend)}
          onOpenAi={openAiSettings}
        />
      ) : pronOpen ? (
        <PronunciationPractice accent={speechLang(prefs)} speed={prefs.speed} onClose={() => setPronOpen(false)} />
      ) : testOpen ? (
        <TestPractice
          accent={speechLang(prefs)}
          smart={smartAi(backend)}
          speed={prefs.speed}
          onClose={() => setTestOpen(false)}
        />
      ) : (
        <main className="flex-1 overflow-y-auto animate-screen-in">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-10 sm:pt-20 pb-16">
            <div className="relative grid lg:grid-cols-[1fr_auto] items-center gap-6">
              <div className="max-w-3xl animate-fade-up">
                <div className="lg:hidden mb-3 animate-pop">
                  <Mascot size={76} bob />
                </div>
                <div className="inline-flex items-center gap-2 rounded-full panel !shadow-none px-3 h-8 text-xs font-extrabold text-muted mb-5">
                  <span className="h-2 w-2 rounded-full bg-sage-400 animate-pulse" />{" "}
                  Unscripted speaking practice
                </div>
                <h1 className="font-display text-[46px] leading-[1.02] sm:text-7xl font-semibold tracking-tight">
                  Real banter.
                  <br />
                  <span className="bg-[linear-gradient(90deg,rgb(var(--accent)),#b98cff,#8cc4ff)] bg-clip-text text-transparent">
                    Zero textbooks.
                  </span>
                </h1>
                <p className="mt-5 text-lg text-muted max-w-xl font-semibold">
                  Unscripted AI speaking practice for adults who actually want
                  to talk. 💬
                </p>
                <Progress
                  sessions={sessions}
                  cards={cards.length}
                  due={dueCards(cards).length}
                  target={langName(prefs.targetLang)}
                  onPractise={() => {
                    setLibraryTab("cards");
                    setLibraryOpen(true);
                  }}
                  onProgress={() => {
                    setLibraryTab("progress");
                    setLibraryOpen(true);
                  }}
                />
              </div>
              <div className="hidden lg:block relative w-72 h-64" aria-hidden>
                <div className="absolute inset-0 grid place-items-center animate-float">
                  <Mascot size={190} bob />
                </div>
                {[
                  ["Hello! 👋", "top-2 left-0", "-8deg", "0s"],
                  ["How’s it going? ✨", "top-6 -right-4", "6deg", ".6s"],
                  ["Nice to meet you!", "bottom-6 -left-6", "5deg", "1.2s"],
                  ["Cheers! 🎉", "bottom-2 right-2", "-5deg", "1.8s"],
                ].map(([w, pos, r, d]) => (
                  <span
                    key={w}
                    className={`absolute ${pos} panel rounded-full px-3 h-8 inline-flex items-center text-sm font-bold animate-float`}
                    style={
                      {
                        ["--r" as string]: r,
                        animationDelay: d,
                      } as React.CSSProperties
                    }
                  >
                    {w}
                  </span>
                ))}
              </div>
            </div>

            <div
              className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 animate-fade-up"
              style={{ animationDelay: ".08s" }}
            >
              <SetupTile
                label="Speaking"
                value={`🗣️ ${langName(prefs.targetLang)}`}
                sub={`from ${langName(prefs.nativeLang)}`}
                onClick={() => setSetupOpen(true)}
              />
              <SetupTile
                label="Level"
                value={`🌱 ${prefs.level} · ${level.label}`}
                sub={level.desc}
                onClick={() => setSetupOpen(true)}
              />
              <SetupTile
                label="Partner vibe"
                value={`${vibe.emoji} ${vibe.name}`}
                sub={vibe.tagline}
                onClick={() => setSetupOpen(true)}
              />
              <SetupTile
                label="Scene"
                value={`${scenario.emoji} ${scenario.title}`}
                sub={scenario.blurb}
                onClick={() => setSetupOpen(true)}
              />
            </div>

            <div
              className="mt-6 flex flex-wrap items-center gap-3 animate-fade-up"
              style={{ animationDelay: ".14s" }}
            >
              <button
                className="btn-primary h-12 px-6 text-base"
                onClick={begin}
                disabled={backend === null}
              >
                Start talking <ArrowRight size={18} />
              </button>
              <button
                className="btn-ghost h-12 px-5"
                onClick={() => setSetupOpen(true)}
              >
                <SlidersHorizontal size={15} /> Customize
              </button>
              <span className="text-xs text-muted">
                Hold Space to talk. Free, no sign-up.
              </span>
            </div>

            {backend !== null && !smartAi(backend) && (
              <button
                onClick={openAiSettings}
                className="mt-5 w-full sm:w-auto text-left flex items-center gap-3 rounded-3xl px-4 py-3 bg-butter-300/20 border-[1.5px] border-butter-400/50 hover:-translate-y-0.5 transition animate-fade-up"
                style={{ animationDelay: ".17s" }}
              >
                <span className="text-2xl" aria-hidden>
                  🧠
                </span>
                <span className="text-sm">
                  <b>Make Chatty smarter, free.</b>{" "}
                  <span className="text-muted">
                    Right now it uses ready-made replies. Add a free Google key
                    (2 minutes) so it really understands you →
                  </span>
                </span>
              </button>
            )}

            {prefs.targetLang === "en" && (
              <div className="mt-10 grid sm:grid-cols-2 gap-3 animate-fade-up" style={{ animationDelay: ".19s" }}>
                <button
                  onClick={() => setTestOpen(true)}
                  className="w-full text-left panel rounded-3xl px-5 py-4 flex items-center gap-4 hover:-translate-y-0.5 transition"
                >
                  <span className="text-3xl" aria-hidden>
                    🇨🇦
                  </span>
                  <span>
                    <span className="font-display text-lg font-semibold block">Speaking test practice</span>
                    <span className="text-sm text-muted">8 timed tasks in the style of CELPIP Speaking, with feedback and sample answers →</span>
                  </span>
                </button>
                <button
                  onClick={() => setPronOpen(true)}
                  className="w-full text-left panel rounded-3xl px-5 py-4 flex items-center gap-4 hover:-translate-y-0.5 transition"
                >
                  <span className="text-3xl" aria-hidden>
                    🎯
                  </span>
                  <span>
                    <span className="font-display text-lg font-semibold block">Say it right</span>
                    <span className="text-sm text-muted">Pronunciation practice: listen, repeat, and see every word turn green →</span>
                  </span>
                </button>
              </div>
            )}

            <div
              className="mt-10 space-y-6 animate-fade-up"
              style={{ animationDelay: ".2s" }}
            >
              {(
                [
                  [
                    "practical",
                    "🌍 Everyday English",
                    "Real-life situations, from cafés to airports.",
                  ],
                  [
                    "business",
                    "💼 Business English",
                    "Meetings, clients, negotiations — sound confident at work.",
                  ],
                  [
                    "playful",
                    "🎭 Just for fun",
                    "Improv scenes to loosen up and laugh.",
                  ],
                ] as const
              ).map(([cat, title, sub]) => (
                <div key={cat}>
                  <div className="flex items-baseline gap-2 mb-2.5">
                    <h2 className="font-display text-lg font-semibold">
                      {title}
                    </h2>
                    <span className="text-xs text-muted font-semibold hidden sm:inline">
                      {sub}
                    </span>
                    {cat === "business" && (
                      <button
                        className="ml-auto text-xs font-bold text-accent hover:underline shrink-0"
                        onClick={() => {
                          setLibraryTab("phrases");
                          setLibraryOpen(true);
                        }}
                      >
                        📖 Phrasebook
                      </button>
                    )}
                  </div>
                  <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap scrollbar-thin">
                    {SCENARIOS.filter((s) => s.category === cat).map((s) => (
                      <button
                        key={s.id}
                        className="chip h-9 shrink-0"
                        aria-pressed={prefs.scenarioId === s.id}
                        onClick={() => update({ scenarioId: s.id })}
                        title={s.blurb}
                      >
                        <span aria-hidden>{s.emoji}</span>
                        {s.title}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-16 grid sm:grid-cols-3 gap-6 border-t hairline pt-8">
              {[
                [
                  "💬 Talk first, fix later",
                  "Corrections wait quietly as a ✨ Natural Upgrade pill. No lectures mid-sentence.",
                ],
                [
                  "🛟 Never get stuck",
                  "Throw a curveball to shake things up, or grab a lifeline when your mind goes blank.",
                ],
                [
                  "🎧 Train your ear",
                  "Hide the text, slow it to 0.8×, and go hands-free so nobody rushes you.",
                ],
              ].map(([t, d]) => (
                <div key={t}>
                  <div className="font-display text-lg font-semibold">{t}</div>
                  <p className="text-sm text-muted mt-1 leading-relaxed">{d}</p>
                </div>
              ))}
            </div>
          </div>
        </main>
      )}

      <SetupDrawer
        open={setupOpen}
        prefs={prefs}
        onChange={update}
        onClose={() => setSetupOpen(false)}
        onStart={begin}
        inSession={studio.started}
        welcome={firstVisit && !studio.started}
        backend={backend}
        onKeyChange={() => setKeyVersion((v) => v + 1)}
      />
      <LibraryDrawer
        open={libraryOpen}
        onClose={() => setLibraryOpen(false)}
        sessions={sessions}
        cards={cards}
        onDeleteCard={(id) => setCards((c) => c.filter((x) => x.id !== id))}
        onOpenSession={(s) => {
          setLibraryOpen(false);
          setRecap({
            recap: s.recap,
            title: s.scenarioTitle,
            fromHistory: true,
          });
        }}
        onClearHistory={() => setSessions([])}
        onSaveCard={saveCard}
        onUpdateCard={(c) =>
          setCards((all) => all.map((x) => (x.id === c.id ? c : x)))
        }
        accent={speechLang(prefs)}
        initialTab={libraryTab}
        level={prefs.level}
        onLevelUp={(l) => {
          update({ level: l });
          setLibraryOpen(false);
        }}
      />
      {recap && (
        <RecapModal
          recap={recap.recap}
          scenarioTitle={recap.title}
          onClose={closeRecap}
          onAgain={() => {
            studio.reset();
            begin();
          }}
          onSaveAll={saveAllFromRecap}
          wins={recap.wins}
        />
      )}
    </div>
  );
}

function SetupTile({
  label,
  value,
  sub,
  onClick,
}: {
  label: string;
  value: string;
  sub: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="text-left panel rounded-3xl p-4 hover:border-[rgb(var(--accent)/0.6)] hover:-translate-y-1 transition group"
    >
      <div className="eyebrow">{label}</div>
      <div className="mt-2 font-semibold leading-snug line-clamp-2">
        {value}
      </div>
      <div className="text-xs text-muted mt-1 line-clamp-2">{sub}</div>
    </button>
  );
}

function EngineBadge({
  backend,
  onClick,
}: {
  backend: Backend | null;
  onClick: () => void;
}) {
  if (backend === null) return null;
  const ai = smartAi(backend);
  return (
    <button
      onClick={onClick}
      className="hidden sm:inline-flex items-center gap-1.5 mr-1 text-[11px] text-muted rounded-full border hairline px-2.5 h-7 hover:text-[rgb(var(--fg))] transition"
      title={
        ai
          ? backend === "gemini"
            ? "Smart AI: Google Gemini (free key)"
            : "Smart AI: OpenAI chat, transcription and voice"
          : "Practice replies. Add a free Google Gemini key in Settings for real AI conversations."
      }
    >
      {ai ? <Cpu size={12} /> : <Globe size={12} />}
      {ai ? "Smart AI on" : "Basic mode · add free AI"}
    </button>
  );
}

function Progress({
  sessions,
  cards,
  due,
  target,
  onPractise,
  onProgress,
}: {
  sessions: SessionRecord[];
  cards: number;
  due: number;
  target: string;
  onPractise: () => void;
  onProgress: () => void;
}) {
  const streak = practiceStreak(sessions.map((s) => s.startedAt));
  const minutes = Math.ceil(
    sessions.reduce((t, s) => t + (s.endedAt - s.startedAt), 0) / 60000,
  );
  if (!sessions.length)
    return (
      <p className="mt-4 text-sm font-bold text-accent">
        Practise speaking {target} — your first conversation is one tap away ✨
      </p>
    );
  const items = [
    [`🔥 ${streak}`, "day streak"],
    [
      `💬 ${sessions.length}`,
      sessions.length === 1 ? "conversation" : "conversations",
    ],
    [`⏱️ ${minutes}`, minutes === 1 ? "minute practised" : "minutes practised"],
    [`📚 ${cards}`, cards === 1 ? "flashcard" : "flashcards"],
    ...(due
      ? [[`⏰ ${due}`, due === 1 ? "card to practise" : "cards to practise"]]
      : []),
  ];
  return (
    <div className="mt-5 flex flex-wrap gap-2">
      {items.map(([v, l]) =>
        l.includes("to practise") ? (
          <button
            key={l}
            onClick={onPractise}
            className="chip h-9 text-sm !border-[rgb(var(--accent))] !bg-[rgb(var(--accent)/0.12)]"
          >
            <b className="font-extrabold">{v}</b>{" "}
            <span className="font-semibold">{l} →</span>
          </button>
        ) : (
          <span
            key={l}
            className="panel !shadow-none rounded-full px-3 h-9 inline-flex items-center gap-1.5 text-sm"
          >
            {l === "day streak" && streak > 0 ? (
              <b className="font-extrabold">
                <span className="inline-block animate-flicker">🔥</span>{" "}
                {streak}
              </b>
            ) : (
              <b className="font-extrabold">{v}</b>
            )}{" "}
            <span className="text-muted font-semibold">{l}</span>
          </span>
        ),
      )}
      <button
        onClick={onProgress}
        className="chip h-9 text-sm !border-sage-400/60 !bg-sage-400/15"
      >
        <b className="font-extrabold">📈</b>{" "}
        <span className="font-semibold">See my progress →</span>
      </button>
    </div>
  );
}

/** Tracks the device's light/dark setting live. */
function useSystemDark(): boolean {
  const q =
    typeof window !== "undefined" && window.matchMedia
      ? window.matchMedia("(prefers-color-scheme: dark)")
      : null;
  const [dark, setDark] = useState(() => q?.matches ?? true);
  useEffect(() => {
    if (!q) return;
    const on = () => setDark(q.matches);
    q.addEventListener?.("change", on);
    return () => q.removeEventListener?.("change", on);
  }, [q]);
  return dark;
}
