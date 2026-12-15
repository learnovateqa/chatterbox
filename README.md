# Chatterbox

> **Real banter. Zero textbooks.**
> Unscripted AI speaking practice for adults who actually want to talk.

Chatterbox is a voice-first conversation studio for practising a language out loud. You pick a scene, a partner vibe and your CEFR level, then just talk. Corrections stay quiet until you want them.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
```

It works without any setup. With no API key, Chatterbox uses:

- **Web Speech API** for speech recognition and text-to-speech (Chrome, Edge or Safari for the mic; typing works in every browser), and
- an **offline engine**: a full scene-aware English mode, plus a small phrase bank for ES / FR / DE / IT / PT / JA, so the whole flow works without a key.

### Full AI mode (OpenAI)

**Easiest, which also works on GitHub Pages:** open **Settings → AI engine** in the app and paste your OpenAI API key. The key is stored only in your browser's `localStorage`, and the browser sends requests straight to `api.openai.com`. OpenAI bills usage to your account.

**Or run it with a server-side key:**

```bash
cp .env.example .env   # then set OPENAI_API_KEY=sk-...
npm run dev            # or: npm run build && npm run preview
```

When `OPENAI_API_KEY` is set, the Vite dev/preview server mounts a small API (`server/openaiPlugin.ts`). The key stays on the server and never reaches the browser bundle.

| Route | Purpose | Upstream |
|---|---|---|
| `GET /api/status` | Tells the client which engine to use | — |
| `POST /api/ai` | `turn` / `hints` / `curveball` / `recap` tasks, JSON mode | Chat Completions (`OPENAI_CHAT_MODEL`, default `gpt-4o-mini`) |
| `POST /api/transcribe` | Push-to-talk / VAD recordings → text | OpenAI transcription (`OPENAI_STT_MODEL`, default `gpt-transcribe`) |
| `POST /api/tts` | Partner voice | OpenAI TTS (`OPENAI_TTS_MODEL`, `OPENAI_TTS_VOICE`) |

If TTS fails, playback falls back to `speechSynthesis` automatically.

> These routes are a local development proxy with no auth or rate limiting. Before deploying publicly, put them behind your own backend.

## Built for English learners

- **English by default**, with an American, British, Canadian or Australian accent for both the voice and speech recognition.
- **28 native languages** for translations, hints and explanations. Your own language is detected from the browser.
- **17 scenes**, including everyday ones: introducing yourself, café, airport, hotel, restaurant, shop returns, directions, phone bookings and a first day at work.
- **Tap any word** in Chatterbox's replies to see its pronunciation, meaning and an example, and save it to your flashcards (uses the free [dictionaryapi.dev](https://dictionaryapi.dev)).
- **The free offline mode is properly useful in English:** questions written for each scene, easier questions at A1–A2, natural reactions to greetings, thanks and questions, and 30+ checks for the mistakes English learners make most often:
  - "I am agree"
  - "I have 25 years"
  - "since 3 years"
  - "didn't went"
  - "informations"
  - "explain me"
  - "I very like"
  - …and more
- **💼 Business English:**
  - 11 workplace scenes: team meeting update, small talk before a meeting, client presentation, contract negotiation, telling a client about a delay, an unhappy customer, asking for a raise, pitching an idea, a video call gone wrong, a job interview and networking.
  - Professional reactions and lifeline phrases.
  - Business Bold Moves.
  - Extra corrections for workplace mistakes ("make a meeting", "according to me", "assist to the meeting") and for blunt phrasing ("I want" → "I'd like", "Send me" → "Could you send me").
  - A **Business Phrasebook** of 34 meeting phrases with audio, which you can save as flashcards.
- **Flashcard practice with spaced repetition:**
  - Saved cards come back just before you'd forget them: Again / Good / Easy, with intervals from 1 to 35 days.
  - A "cards to practise" reminder appears on the home page.
- **Installable app:**
  - Add Chatterbox to your phone's home screen (📲 Install app in Chrome/Edge, or Share → Add to Home Screen on iPhone).
  - It opens even without internet; voice and AI features still need a connection.
- **A first-visit welcome** and a **🔥 daily streak** with conversation, minute and flashcard counts.

## Features

- **Quick-start drawer:** target and native language, CEFR A1–C2, partner vibe (Warm, Witty, Dramatic, Direct), and a scenario deck (Practical / Playful + Custom).
- **Studio:** a canvas orb driven by live mic or TTS levels, with *Listening / Thinking / Speaking* states.
  - **Push-to-talk:** hold the button or hold **Space**.
  - **Hands-free:** auto-detects when you finish, after a generous 2.2 s of silence.
  - **Playback speed:** 0.8× / 1.0× / 1.15×.
  - **Pure Listening mode:** hides the partner's text, with replay and per-line peek.
  - **Typing:** always available as a fallback.
- **Curveball:** a random plot twist, shown as a stage-direction banner, that the partner reacts to in character.
- **Lifeline:** 3 context-aware things you could say next, with translations and audio.
- **Bold Move:** a skippable creative nudge every 3–4 turns (can be turned off in settings).
- **✨ Natural Upgrade:** appears only on your lines that have a real mistake. It shows *what you said → how a native says it → why*.
- **Chatterbox Recap:** speaking time, words, unique vocabulary, your best line, top 3 upgrades and 1 focus pattern, plus **Save phrases to flashcards**.
- **Library:** past sessions and their recaps, plus flip-card flashcards with audio.
- **Persistence:** preferences, session history and flashcards are stored in `localStorage`.
- Dark and light themes, mobile-first layout, reduced-motion support, and clear error states for a blocked or missing mic.

## Deployment

`.github/workflows/pages.yml` builds the app and publishes `dist/` to GitHub Pages on every push to `main`. It's best to set **Settings → Pages → Source** to **GitHub Actions**. If the source is still "Deploy from a branch", the workflow waits for GitHub's default Pages build to finish and then publishes, so the built app is always the version that ends up live.

## Project layout

```
server/openaiPlugin.ts   Key-holding API proxy (dev + preview servers)
src/ai/prompts.ts        CHATTERBOX_SYSTEM_PROMPT + per-task instructions (shared by client & server)
src/ai/engine.ts         ConversationEngine: RemoteEngine (OpenAI) / OfflineEngine
src/ai/offlineBank.ts    Offline demo phrase banks & correction rules
src/audio/               SpeechInput / SpeechOutput providers (Web Speech, Whisper, OpenAI TTS)
src/hooks/useStudio.ts   Conversation state machine (listen → think → speak)
src/components/          Studio, Orb, Transcript, SetupDrawer, RecapModal, LibraryDrawer
```

### Swapping the AI or audio provider

- **System prompt:** edit `CHATTERBOX_SYSTEM_PROMPT` in `src/ai/prompts.ts`. Its `{{PLACEHOLDERS}}` are filled from the session settings.
- **Another LLM:** change the `/api/ai` handler. The client only expects the JSON shapes described in `TASK_INSTRUCTIONS`.
- **Another audio provider (for example the OpenAI Realtime API):** implement `SpeechInput` / `SpeechOutput` from `src/audio/types.ts` and return it from `createAudio()` in `src/audio/index.ts`.
