/**
 * Natural, human-sounding voice for free: Google's Gemini text-to-speech,
 * using the learner's own free Google AI key (stored only on this device).
 * The free tier has a daily limit; when it's reached we quietly use the
 * device voice until tomorrow.
 */
import { keyStore } from '../ai/openaiClient';

const BASE = 'https://generativelanguage.googleapis.com/v1beta';
const MODEL_KEY = 'chatterbox:gemini-tts-model';
const OFF_KEY = 'chatterbox:gemini-tts-off';
export const GEMINI_VOICE_KEY = 'chatterbox:gemini-voice';
const DEFAULT_MODEL = 'gemini-2.5-flash-preview-tts';

/** Friendly prebuilt voices (Google's names), shown in Settings. */
export const GEMINI_VOICES: { id: string; label: string }[] = [
  { id: 'Aoede', label: 'Aoede · warm, breezy (woman)' },
  { id: 'Leda', label: 'Leda · bright, young (woman)' },
  { id: 'Kore', label: 'Kore · clear, calm (woman)' },
  { id: 'Puck', label: 'Puck · upbeat (man)' },
  { id: 'Charon', label: 'Charon · deep, relaxed (man)' },
  { id: 'Fenrir', label: 'Fenrir · lively (man)' },
];

const ls = {
  get: (k: string) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k: string, v: string) => {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* ignore */
    }
  },
  del: (k: string) => {
    try {
      localStorage.removeItem(k);
    } catch {
      /* ignore */
    }
  },
};

const today = () => new Date().toISOString().slice(0, 10);
export const geminiVoice = () => ls.get(GEMINI_VOICE_KEY) || 'Aoede';
export const setGeminiVoice = (v: string) => ls.set(GEMINI_VOICE_KEY, v);
/** Has the free daily voice limit been reached today? */
export const geminiVoiceResting = () => ls.get(OFF_KEY) === today();

/** Find a text-to-speech model this key can use (names change over time). */
async function ttsModel(key: string): Promise<string> {
  const cached = ls.get(MODEL_KEY);
  if (cached) return cached;
  try {
    const r = await fetch(`${BASE}/models?pageSize=200`, { headers: { 'x-goog-api-key': key } });
    const j = (await r.json()) as { models?: { name: string; supportedGenerationMethods?: string[] }[] };
    const names = (j.models ?? []).map((m) => m.name.replace(/^models\//, '')).filter((n) => /tts/i.test(n));
    const pick = names.find((n) => /flash/i.test(n) && !/lite/i.test(n)) ?? names.find((n) => /flash/i.test(n)) ?? names[0];
    if (pick) {
      ls.set(MODEL_KEY, pick);
      return pick;
    }
  } catch {
    /* fall through */
  }
  return DEFAULT_MODEL;
}

const ACCENT: Record<string, string> = { 'en-US': 'American', 'en-GB': 'British', 'en-CA': 'Canadian', 'en-AU': 'Australian' };

/** 16-bit mono PCM → a WAV file the browser can play. */
function wav(pcm: Uint8Array, rate = 24000): Blob {
  const h = new DataView(new ArrayBuffer(44));
  const str = (o: number, s: string) => [...s].forEach((c, i) => h.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF');
  h.setUint32(4, 36 + pcm.length, true);
  str(8, 'WAVE');
  str(12, 'fmt ');
  h.setUint32(16, 16, true);
  h.setUint16(20, 1, true);
  h.setUint16(22, 1, true);
  h.setUint32(24, rate, true);
  h.setUint32(28, rate * 2, true);
  h.setUint16(32, 2, true);
  h.setUint16(34, 16, true);
  str(36, 'data');
  h.setUint32(40, pcm.length, true);
  return new Blob([h.buffer, pcm], { type: 'audio/wav' });
}

// Replays (Listen again, practice sentences) reuse audio instead of spending the daily free limit.
const cache = new Map<string, Blob>();

/** Speak with Gemini TTS. Throws when unavailable, so the caller can use the device voice. */
export async function geminiSpeech(text: string, signal: AbortSignal, lang = 'en-US'): Promise<Blob> {
  const id = `${geminiVoice()}|${lang}|${text}`;
  const hit = cache.get(id);
  if (hit) return hit;
  const blob = await fetchSpeech(text, signal, lang);
  cache.set(id, blob);
  if (cache.size > 60) cache.delete(cache.keys().next().value as string);
  return blob;
}

async function fetchSpeech(text: string, signal: AbortSignal, lang: string): Promise<Blob> {
  const key = keyStore.get();
  if (!key || keyStore.provider() !== 'gemini') throw new Error('no gemini key');
  if (geminiVoiceResting()) throw new Error('daily voice limit reached');
  const model = await ttsModel(key);
  const accent = ACCENT[lang];
  const style = accent
    ? `Say this like a real, friendly person chatting, with a natural ${accent} English accent, relaxed pace, warm tone:`
    : 'Say this like a real, friendly person chatting, with a relaxed pace and warm tone:';
  const r = await fetch(`${BASE}/models/${model}:generateContent`, {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      contents: [{ parts: [{ text: `${style}\n${text}` }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: geminiVoice() } } },
      },
    }),
  });
  if (r.status === 429) {
    ls.set(OFF_KEY, today()); // free daily limit: rest until tomorrow
    throw new Error('daily voice limit reached');
  }
  if (r.status === 404) ls.del(MODEL_KEY); // model renamed: rediscover next time
  if (!r.ok) throw new Error(`voice failed (${r.status})`);
  const j = (await r.json()) as { candidates?: { content?: { parts?: { inlineData?: { data?: string; mimeType?: string } }[] } }[] };
  const part = j.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)?.inlineData;
  if (!part?.data) throw new Error('no audio');
  const bin = atob(part.data);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const rate = Number(part.mimeType?.match(/rate=(\d+)/)?.[1]) || 24000;
  return /wav|mpeg|mp3|ogg/i.test(part.mimeType ?? '') ? new Blob([bytes], { type: part.mimeType }) : wav(bytes, rate);
}
