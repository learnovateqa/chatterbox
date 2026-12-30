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

### Free smart AI (Google Gemini)

Without a key, Chatty uses ready-made practice replies (basic mode). For real conversations at no cost, a learner opens **Settings → Chatty's brain**, creates a free key at [Google AI Studio](https://aistudio.google.com/apikey) (sign in with Google, then *Create API key*) and pastes it in. Gemini keys start with `AIza`.

- Calls go from the browser straight to Google's OpenAI-compatible endpoint (`generativelanguage.googleapis.com/v1beta/openai`), so this works on GitHub Pages.
- When the key is saved, the app picks a fast Flash / Flash-Lite model the key can use and remembers it.
- If a call fails, for example because the daily free limit is used up, that turn falls back to a practice reply and a gentle notice is shown.
- **A natural, human-sounding voice for free:** the same key also gives Chatty Google's Gemini text-to-speech voice, with the chosen accent. Learners can pick from 6 voices in Settings. Google's free plan has a daily limit; once it's reached, Chatty uses the device voice until the next day.
- Speech recognition stays in the browser.
- Google may use free-tier conversations to improve its products. The app says so next to the key box.

### Full AI mode (OpenAI)

**Easiest, which also works on GitHub Pages:** open **Settings → Chatty's brain** in the app and paste your OpenAI API key. The key is stored only in your browser's `localStorage`, and the browser sends requests straight to `api.openai.com`. OpenAI bills usage to your account.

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
- **Basic mode listens to what you say (English):** Chatty uses your name, reacts to your job, country and hobbies, asks a follow-up about your answer, answers your questions in character (prices, times, its own life), bounces personal questions back ("What about you?"), never re-asks something you already told it, keeps service scenes in a natural order (size → milk → here or to go), re-asks gently when you're stuck, and says goodbye properly. See `src/ai/offlineSmart.ts`.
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
- **📈 Progress:** first sessions vs latest ones (words per answer, sentences with nothing to fix, different words), a chart of the last 10 conversations, mistakes that keep coming back, and a suggestion to move up a level when you're ready. Each recap also says what went better than last time.
- **Easier speaking:** hold the button, or tap once and tap again when you finish. Words appear live while you talk, and a friendly tip appears if nothing was heard.
- **🇨🇦 Speaking test practice:** 8 timed tasks in the style of the CELPIP-General Speaking test (advice, personal experience, describing a scene, predictions, comparing and persuading, difficult situations, opinions, unusual situations). Prep and speaking timers, a task checklist, pace and filler counts, grammar upgrades, a strong sample answer to read or listen to, and, with a key, an AI examiner's practice estimate. All prompts are original; not affiliated with CELPIP.
- **🎯 Say it right:** listen-and-repeat pronunciation practice in 9 sets (th, V/W, R/L, P/F, ship/sheep, -ed endings, everyday, work and speaking-test phrases). Each word turns green or red, with a score, a slow-listen button and mouth tips for typical sound swaps ("three" heard as "tree"). Works without a key.
- **Basic-mode helpers:** the 🛟 Lifeline suggests three answers to the question Chatty just asked (simple, natural, stretch), the 🎲 Curveball gets a reaction to what actually happened, and the recap shows fuller versions of very short answers.
- **Choose Chatty's voice:** pick any voice installed on the device and test it. The best-sounding ones are marked ⭐ and novelty voices are hidden. Settings also explains how to get more natural voices (Edge's "Natural" voices, Enhanced voices on iPhone).
- **Light, dark or Auto:** Auto follows the device's own setting, the ☀️/🌙 button switches instantly, and the choice is in Settings → Look.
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
