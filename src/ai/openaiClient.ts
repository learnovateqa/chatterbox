/**
 * OpenAI transport with two modes:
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
  clear() {
    try {
      localStorage.removeItem(KEY);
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
  const r = await fetch(`${API}/chat/completions`, {
    method: 'POST',
    headers: { ...auth(k), 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODELS.chat,
      temperature: task === 'recap' ? 0.4 : 0.9,
      response_format: { type: 'json_object' },
      messages: buildMessages(task, ctx, transcript.slice(-40), extra),
    }),
  });
  if (!r.ok) await fail(r);
  const data = (await r.json()) as { choices: { message: { content: string } }[] };
  return JSON.parse(data.choices[0]?.message?.content || '{}') as T;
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
