/**
 * AI transport. A key pasted in Settings is either a Google Gemini key
 * ("AIza…", free from Google AI Studio — chat only, speech stays in the
 * browser) or an OpenAI key ("sk-…", chat + Whisper + TTS). Modes:
 *  - "byok": the learner pasted their own key in Settings. It is stored only in
 *    this browser (localStorage) and requests go straight to api.openai.com.
 *    This is what makes full AI mode work on static hosting like GitHub Pages.
 *  - "server": no browser key, so calls go to the local /api proxy, which holds
 *    OPENAI_API_KEY server-side (npm run dev / preview).
 */
import { buildMessages, type AiTask, type ChatLine, type PromptContext } from './prompts';

const KEY = 'chatterbox:openai-key';
const API = 'https://api.openai.com/v1';
const MODELS = { chat: 'gpt-4o-mini', stt: 'gpt-transcribe', tts: 'tts-1', voice: 'alloy' };

/* Google Gemini through its OpenAI-compatible endpoint (allows browser calls). */
const GEMINI = 'https://generativelanguage.googleapis.com/v1beta/openai';
const GEMINI_MODEL_KEY = 'chatterbox:gemini-model';
/** Fast, free-tier text models, best first. Whatever the key can use is picked when it is saved. */
const GEMINI_PREFERRED = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-2.5-flash-lite', 'gemini-2.5-flash'];

export type KeyProvider = 'gemini' | 'openai';
export const providerOf = (k: string): KeyProvider => (k.trim().startsWith('AIza') ? 'gemini' : 'openai');

export const keyStore = {
  get(): string | null {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  },
  set(k: string) {
    try {
      localStorage.setItem(KEY, k.trim());
    } catch {
      /* ignore */
    }
  },
  provider(): KeyProvider | null {
    const k = this.get();
    return k ? providerOf(k) : null;
  },
  clear() {
    try {
      localStorage.removeItem(KEY);
      localStorage.removeItem(GEMINI_MODEL_KEY);
    } catch {
      /* ignore */
    }
  },
};

const auth = (k: string) => ({ Authorization: `Bearer ${k}` });

async function fail(r: Response): Promise<never> {
  let msg = `OpenAI request failed (${r.status})`;
  try {
    const j = (await r.json()) as { error?: { message?: string } | string };
    const m = typeof j.error === 'string' ? j.error : j.error?.message;
    if (m) msg = r.status === 401 ? 'Your OpenAI key was rejected. Check it in Settings.' : m.slice(0, 200);
    if (r.status === 429) msg = 'The AI is busy (free limit reached for now).';
  } catch {
    /* ignore */
  }
  throw new Error(msg);
}

export async function aiTask<T>(task: AiTask, ctx: PromptContext, transcript: ChatLine[], extra?: string): Promise<T> {
  const k = keyStore.get();
  if (!k) {
    const r = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ task, ctx, transcript, extra }),
    });
    if (!r.ok) await fail(r);
    return (await r.json()) as T;
  }
  const gemini = providerOf(k) === 'gemini';
  const r = await fetch(`${gemini ? GEMINI : API}/chat/completions`, {
    method: 'POST',
    headers: { ...auth(k), 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: gemini ? geminiModel() : MODELS.chat,
      temperature: task === 'recap' ? 0.4 : 0.9,
      response_format: { type: 'json_object' },
      messages: buildMessages(task, ctx, transcript.slice(-40), extra),
    }),
  });
  if (!r.ok) await fail(r);
  const data = (await r.json()) as { choices: { message: { content: string } }[] };
  return parseJson<T>(data.choices[0]?.message?.content || '{}');
}

/** Models sometimes wrap JSON in ```json fences or add a stray sentence; pull the object out. */
function parseJson<T>(raw: string): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    const a = raw.indexOf('{');
    const b = raw.lastIndexOf('}');
    if (a >= 0 && b > a) return JSON.parse(raw.slice(a, b + 1)) as T;
    throw new Error('The AI sent an unreadable reply.');
  }
}

function geminiModel(): string {
  try {
    return localStorage.getItem(GEMINI_MODEL_KEY) || GEMINI_PREFERRED[0];
  } catch {
    return GEMINI_PREFERRED[0];
  }
}

/** Find a Gemini model this key can actually use (free tier included) with a tiny test call. */
async function validateGemini(k: string): Promise<{ ok: true } | { ok: false; error: string }> {
  let ids: string[] = [];
  try {
    const r = await fetch(`${GEMINI}/models`, { headers: auth(k) });
    if (r.status === 400 || r.status === 401 || r.status === 403) return { ok: false, error: 'Google rejected that key. Copy it again from AI Studio.' };
    if (r.ok) {
      const d = (await r.json()) as { data?: { id: string }[] };
      ids = (d.data ?? []).map((m) => m.id.replace(/^models\//, ''));
    }
  } catch {
    return { ok: false, error: 'Could not reach Google. Check your connection.' };
  }
  const usable = (id: string) => /flash/.test(id) && !/image|tts|audio|live|vision|embed|thinking|exp/.test(id);
  const candidates = [
    ...GEMINI_PREFERRED.filter((m) => !ids.length || ids.includes(m)),
    ...ids.filter((m) => usable(m) && !m.includes('preview') && !GEMINI_PREFERRED.includes(m)),
    ...ids.filter((m) => usable(m) && m.includes('preview')),
  ].slice(0, 5);
  let last = 'This key can’t use any Gemini chat model yet.';
  for (const model of candidates) {
    try {
      const r = await fetch(`${GEMINI}/chat/completions`, {
        method: 'POST',
        headers: { ...auth(k), 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, messages: [{ role: 'user', content: 'Reply with the word OK.' }], max_tokens: 20 }),
      });
      if (r.ok) {
        try {
          localStorage.setItem(GEMINI_MODEL_KEY, model);
        } catch {
          /* ignore */
        }
        return { ok: true };
      }
      if (r.status === 401 || r.status === 403) return { ok: false, error: 'Google rejected that key. Copy it again from AI Studio.' };
      if (r.status === 429) last = 'This key has hit Google’s free limit for now. Try again in a minute.';
    } catch {
      last = 'Could not reach Google. Check your connection.';
    }
  }
  return { ok: false, error: last };
}

export async function transcribe(audio: Blob, lang: string): Promise<string> {
  const k = keyStore.get();
  const type = audio.type.split(';')[0] || 'audio/webm';
  let r: Response;
  if (!k) {
    r = await fetch(`/api/transcribe?lang=${encodeURIComponent(lang)}`, { method: 'POST', headers: { 'Content-Type': type }, body: audio });
  } else {
    const ext = type.includes('mp4') ? 'mp4' : type.includes('ogg') ? 'ogg' : type.includes('wav') ? 'wav' : 'webm';
    const form = new FormData();
    form.append('file', audio, `speech.${ext}`);
    form.append('model', MODELS.stt);
    form.append('language', lang);
    r = await fetch(`${API}/audio/transcriptions`, { method: 'POST', headers: auth(k), body: form });
  }
  if (!r.ok) await fail(r);
  return ((await r.json()) as { text: string }).text ?? '';
}

export async function speech(text: string, signal?: AbortSignal): Promise<Blob> {
  const k = keyStore.get();
  const r = k
    ? await fetch(`${API}/audio/speech`, {
        method: 'POST',
        headers: { ...auth(k), 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: MODELS.tts, voice: MODELS.voice, input: text.slice(0, 4000), response_format: 'mp3' }),
        signal,
      })
    : await fetch('/api/tts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }), signal });
  if (!r.ok) await fail(r);
  return r.blob();
}

/** Cheap check that a key works before saving it. */
export async function validateKey(k: string): Promise<{ ok: true } | { ok: false; error: string }> {
  if (providerOf(k) === 'gemini') return validateGemini(k.trim());
  try {
    const r = await fetch(`${API}/models/${MODELS.chat}`, { headers: auth(k.trim()) });
    if (r.ok) return { ok: true };
    if (r.status === 401) return { ok: false, error: 'That key was rejected by OpenAI.' };
    if (r.status === 404) return { ok: false, error: `This key can’t access ${MODELS.chat}.` };
    if (r.status === 429) return { ok: false, error: 'This key has no remaining quota or credits.' };
    return { ok: false, error: `OpenAI returned ${r.status}.` };
  } catch {
    return { ok: false, error: 'Could not reach OpenAI. Check your connection.' };
  }
}

/** One-off JSON request with the learner's own key (used by speaking-test feedback). */
export async function aiJson<T>(system: string, user: string): Promise<T> {
  const k = keyStore.get();
  if (!k) throw new Error('no key');
  const gemini = providerOf(k) === 'gemini';
  const r = await fetch(`${gemini ? GEMINI : API}/chat/completions`, {
    method: 'POST',
    headers: { ...auth(k), 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: gemini ? geminiModel() : MODELS.chat,
      temperature: 0.3,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
    }),
  });
  if (!r.ok) await fail(r);
  const data = (await r.json()) as { choices: { message: { content: string } }[] };
  return parseJson<T>(data.choices[0]?.message?.content || '{}');
}
