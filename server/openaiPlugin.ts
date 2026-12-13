/**
 * Vite plugin that mounts a tiny API on the dev & preview servers so the
 * OpenAI key stays server-side. When OPENAI_API_KEY is absent, /api/status
 * reports `openai: false` and the browser falls back to Web Speech + the
 * offline engine.
 *
 *   GET  /api/status       -> { openai: boolean }
 *   POST /api/ai           -> { task, ctx, transcript, extra } -> task JSON
 *   POST /api/transcribe   -> raw audio body (audio/webm etc.) -> { text }
 *   POST /api/tts          -> { text, speed } -> audio/mpeg
 */
import type { Plugin, Connect } from 'vite';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { buildMessages, type AiTask, type ChatLine, type PromptContext } from '../src/ai/prompts';

const MAX_BODY = 15 * 1024 * 1024;

function readBody(req: IncomingMessage): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on('data', (c: Buffer) => {
      size += c.length;
      if (size > MAX_BODY) {
        reject(new Error('Body too large'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function json(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
}

const TASKS: AiTask[] = ['turn', 'hints', 'curveball', 'recap'];

export function chatterboxApi(env: Record<string, string | undefined>): Plugin {
  const key = env.OPENAI_API_KEY?.trim();
  const chatModel = env.OPENAI_CHAT_MODEL || 'gpt-4o-mini';
  const sttModel = env.OPENAI_STT_MODEL || 'gpt-transcribe';
  const ttsModel = env.OPENAI_TTS_MODEL || 'tts-1';
  const ttsVoice = env.OPENAI_TTS_VOICE || 'alloy';
  const auth = { Authorization: `Bearer ${key}` };

  const handler: Connect.NextHandleFunction = async (req, res, next) => {
    const url = req.url?.split('?')[0] ?? '';
    if (!url.startsWith('/api/')) return next();

    try {
      if (url === '/api/status' && req.method === 'GET') {
        return json(res, 200, { openai: Boolean(key) });
      }
      if (!key) return json(res, 503, { error: 'OPENAI_API_KEY is not configured' });
      if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });

      if (url === '/api/ai') {
        const body = JSON.parse((await readBody(req)).toString('utf8')) as {
          task: AiTask;
          ctx: PromptContext;
          transcript: ChatLine[];
          extra?: string;
        };
        if (!TASKS.includes(body.task)) return json(res, 400, { error: 'Unknown task' });
        const transcript = (body.transcript ?? []).slice(-40);
        const r = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { ...auth, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: chatModel,
            temperature: body.task === 'recap' ? 0.4 : 0.9,
            response_format: { type: 'json_object' },
            messages: buildMessages(body.task, body.ctx, transcript, body.extra),
          }),
        });
        if (!r.ok) return json(res, r.status, { error: await r.text() });
        const data = (await r.json()) as { choices: { message: { content: string } }[] };
        return json(res, 200, JSON.parse(data.choices[0]?.message?.content || '{}'));
      }

      if (url === '/api/transcribe') {
        const audio = await readBody(req);
        const type = req.headers['content-type'] || 'audio/webm';
        const ext = type.includes('mp4') ? 'mp4' : type.includes('ogg') ? 'ogg' : type.includes('wav') ? 'wav' : 'webm';
        const lang = new URL(req.url!, 'http://x').searchParams.get('lang') || undefined;
        const form = new FormData();
        form.append('file', new Blob([audio], { type }), `speech.${ext}`);
        form.append('model', sttModel);
        if (lang) form.append('language', lang);
        const r = await fetch('https://api.openai.com/v1/audio/transcriptions', { method: 'POST', headers: auth, body: form });
        if (!r.ok) return json(res, r.status, { error: await r.text() });
        const data = (await r.json()) as { text: string };
        return json(res, 200, { text: data.text });
      }

      if (url === '/api/tts') {
        const { text, speed } = JSON.parse((await readBody(req)).toString('utf8')) as { text: string; speed?: number };
        const r = await fetch('https://api.openai.com/v1/audio/speech', {
          method: 'POST',
          headers: { ...auth, 'Content-Type': 'application/json' },
          body: JSON.stringify({ model: ttsModel, voice: ttsVoice, input: String(text).slice(0, 4000), speed: speed ?? 1, response_format: 'mp3' }),
        });
        if (!r.ok || !r.body) return json(res, r.status, { error: await r.text() });
        res.statusCode = 200;
        res.setHeader('Content-Type', 'audio/mpeg');
        res.end(Buffer.from(await r.arrayBuffer()));
        return;
      }

      return json(res, 404, { error: 'Not found' });
    } catch (err) {
      return json(res, 500, { error: err instanceof Error ? err.message : String(err) });
    }
  };

  return {
    name: 'chatterbox-api',
    configureServer(server) {
      server.middlewares.use(handler);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handler);
    },
  };
}
