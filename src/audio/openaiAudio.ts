import { AudioError, type ListenOptions, type SpeechInput, type SpeechInputHandlers, type SpeechOutput } from './types';
import { MicMeter } from './micMeter';
import { WebSpeechOutput } from './webSpeech';

const SPEECH_THRESHOLD = 0.06;

/** Records with MediaRecorder and transcribes via the server's Whisper proxy. */
export class WhisperInput implements SpeechInput {
  readonly kind = 'whisper' as const;
  private meter = new MicMeter();
  private rec: MediaRecorder | null = null;
  private chunks: Blob[] = [];
  private emit = false;
  private vadTimer: number | undefined;
  private speechAt = 0;
  private lastLoud = 0;

  constructor(private h: SpeechInputHandlers) {}

  async start(opts: ListenOptions) {
    if (typeof MediaRecorder === 'undefined') throw new AudioError('unsupported', 'Recording is not supported in this browser.');
    const stream = await this.meter.open();
    const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find((m) => MediaRecorder.isTypeSupported?.(m));
    this.rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    this.chunks = [];
    this.emit = true;
    this.speechAt = 0;
    this.lastLoud = 0;
    this.rec.ondataavailable = (e) => e.data.size && this.chunks.push(e.data);
    this.rec.onstop = () => void this.finish(opts.lang);
    this.rec.start(250);
    this.h.onInterim('');

    // Simple energy-based VAD: measure speaking time, and auto-stop in hands-free mode.
    this.vadTimer = window.setInterval(() => {
      const now = performance.now();
      if (this.meter.level() > SPEECH_THRESHOLD) {
        if (!this.speechAt) this.speechAt = now;
        this.lastLoud = now;
      } else if (opts.autoStop && this.speechAt && now - this.lastLoud > opts.silenceMs) {
        this.stop();
      }
    }, 80);
  }

  private async finish(lang: string) {
    window.clearInterval(this.vadTimer);
    const type = this.rec?.mimeType || 'audio/webm';
    const spokenMs = this.speechAt ? (this.lastLoud || performance.now()) - this.speechAt : 0;
    this.meter.close();
    this.rec = null;
    if (!this.emit) return;
    this.emit = false;
    if (!this.speechAt) return this.h.onFinal('', 0);
    try {
      const r = await fetch(`/api/transcribe?lang=${encodeURIComponent(lang.split('-')[0])}`, {
        method: 'POST',
        headers: { 'Content-Type': type.split(';')[0] },
        body: new Blob(this.chunks, { type }),
      });
      if (!r.ok) throw new Error(String(r.status));
      const { text } = (await r.json()) as { text: string };
      this.h.onFinal((text ?? '').trim(), spokenMs);
    } catch {
      this.h.onError(new AudioError('network', 'Transcription failed. Check your connection or API key.'));
    }
  }

  stop() {
    if (this.rec && this.rec.state !== 'inactive') this.rec.stop();
  }
  cancel() {
    this.emit = false;
    this.stop();
    window.clearInterval(this.vadTimer);
    this.meter.close();
  }
  level() {
    return this.meter.level();
  }
}

/** Plays OpenAI TTS audio with real level metering; falls back to Web Speech on failure. */
export class OpenAITTSOutput implements SpeechOutput {
  readonly kind = 'openai' as const;
  private audio: HTMLAudioElement | null = null;
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private buf: Uint8Array | null = null;
  private fallback = new WebSpeechOutput();
  private usingFallback = false;
  private abort: AbortController | null = null;

  async speak(text: string, lang: string, rate: number): Promise<void> {
    this.cancel();
    this.abort = new AbortController();
    try {
      const r = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
        signal: this.abort.signal,
      });
      if (!r.ok) throw new Error(String(r.status));
      const url = URL.createObjectURL(await r.blob());
      const audio = new Audio(url);
      audio.playbackRate = rate; // preservesPitch is on by default
      this.audio = audio;
      this.attachAnalyser(audio);
      await new Promise<void>((resolve) => {
        audio.onended = audio.onerror = audio.onpause = () => resolve();
        audio.play().catch(() => resolve());
      });
      URL.revokeObjectURL(url);
    } catch (e) {
      if ((e as Error).name === 'AbortError') return;
      this.usingFallback = true;
      await this.fallback.speak(text, lang, rate);
      this.usingFallback = false;
    } finally {
      this.audio = null;
    }
  }

  private attachAnalyser(audio: HTMLAudioElement) {
    try {
      this.ctx ??= new AudioContext();
      const src = this.ctx.createMediaElementSource(audio);
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 512;
      this.buf = new Uint8Array(this.analyser.fftSize);
      src.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
      void this.ctx.resume();
    } catch {
      this.analyser = null;
    }
  }

  cancel() {
    this.abort?.abort();
    this.audio?.pause();
    this.audio = null;
    this.fallback.cancel();
  }

  level() {
    if (this.usingFallback) return this.fallback.level();
    if (!this.audio || !this.analyser || !this.buf) return this.audio ? 0.4 : 0;
    this.analyser.getByteTimeDomainData(this.buf);
    let peak = 0;
    for (const v of this.buf) peak = Math.max(peak, Math.abs(v - 128));
    return Math.min(1, (peak / 128) * 1.6);
  }
}
