import { AudioError, type ListenOptions, type SpeechInput, type SpeechInputHandlers, type SpeechOutput } from './types';
import { MicMeter } from './micMeter';

/* Minimal typings for the (still prefixed) Web Speech recognition API. */
interface SRResult { isFinal: boolean; 0: { transcript: string } }
interface SREvent { resultIndex: number; results: ArrayLike<SRResult> }
interface SR {
  lang: string; continuous: boolean; interimResults: boolean; maxAlternatives: number;
  start(): void; stop(): void; abort(): void;
  onresult: ((e: SREvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  onspeechstart: (() => void) | null;
}
type SRCtor = new () => SR;

export const getRecognitionCtor = (): SRCtor | null =>
  ((window as unknown as { SpeechRecognition?: SRCtor; webkitSpeechRecognition?: SRCtor }).SpeechRecognition ??
    (window as unknown as { webkitSpeechRecognition?: SRCtor }).webkitSpeechRecognition) ||
  null;

export const hasWebSpeechInput = () => getRecognitionCtor() !== null;
export const hasWebSpeechOutput = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

export class WebSpeechInput implements SpeechInput {
  readonly kind = 'webspeech' as const;
  private rec: SR | null = null;
  private meter = new MicMeter();
  private finalText = '';
  private interim = '';
  private startedAt = 0;
  private speechAt = 0;
  private silenceTimer: number | undefined;
  private emitOnEnd = false;
  private active = false;

  constructor(private h: SpeechInputHandlers) {}

  async start(opts: ListenOptions) {
    const Ctor = getRecognitionCtor();
    if (!Ctor) throw new AudioError('unsupported', 'Speech recognition is not supported in this browser.');
    await this.meter.open(); // surfaces permission errors cleanly + drives the visualiser
    this.finalText = '';
    this.interim = '';
    this.startedAt = performance.now();
    this.speechAt = 0;
    this.emitOnEnd = true;
    this.active = true;

    const rec = new Ctor();
    rec.lang = opts.lang;
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    const armSilence = () => {
      if (!opts.autoStop) return;
      window.clearTimeout(this.silenceTimer);
      this.silenceTimer = window.setTimeout(() => this.stop(), opts.silenceMs);
    };

    rec.onspeechstart = () => {
      if (!this.speechAt) this.speechAt = performance.now();
    };
    rec.onresult = (e) => {
      if (!this.speechAt) this.speechAt = performance.now();
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) this.finalText += (this.finalText ? ' ' : '') + r[0].transcript.trim();
        else interim += r[0].transcript;
      }
      this.interim = interim.trim();
      this.h.onInterim([this.finalText, this.interim].filter(Boolean).join(' '));
      armSilence();
    };
    rec.onerror = (e) => {
      if (e.error === 'no-speech' || e.error === 'aborted') return; // handled in onend
      this.emitOnEnd = false;
      const code = e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'mic-blocked' : e.error === 'network' ? 'network' : 'unknown';
      this.h.onError(new AudioError(code, `Speech recognition error: ${e.error}`));
    };
    rec.onend = () => {
      // Chrome ends recognition on its own after long silences; keep listening while active.
      if (this.active && !this.finalText && !this.interim) {
        try {
          rec.start();
          return;
        } catch {
          /* fall through */
        }
      }
      this.finish();
    };
    this.rec = rec;
    rec.start();
  }

  private finish() {
    window.clearTimeout(this.silenceTimer);
    this.meter.close();
    const text = [this.finalText, this.interim].filter(Boolean).join(' ').trim();
    const emit = this.emitOnEnd;
    this.emitOnEnd = false;
    this.active = false;
    this.rec = null;
    if (emit) {
      const ms = performance.now() - (this.speechAt || this.startedAt);
      this.h.onFinal(text, Math.max(0, ms));
    }
  }

  stop() {
    this.active = false;
    window.clearTimeout(this.silenceTimer);
    if (this.rec) this.rec.stop();
    else this.meter.close();
  }

  cancel() {
    this.emitOnEnd = false;
    this.active = false;
    window.clearTimeout(this.silenceTimer);
    this.rec?.abort();
    this.meter.close();
  }

  level() {
    return this.meter.level();
  }
}

export class WebSpeechOutput implements SpeechOutput {
  readonly kind = 'webspeech' as const;
  private speaking = false;
  private t0 = 0;

  speak(text: string, lang: string, rate: number): Promise<void> {
    return new Promise((resolve) => {
      if (!hasWebSpeechOutput()) return resolve();
      const synth = window.speechSynthesis;
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      u.rate = rate;
      const voice = pickVoice(lang);
      if (voice) u.voice = voice;
      const done = () => {
        this.speaking = false;
        resolve();
      };
      u.onend = done;
      u.onerror = done;
      this.speaking = true;
      this.t0 = performance.now();
      synth.speak(u);
      // Safety net: some engines never fire onend.
      window.setTimeout(() => this.speaking && done(), 2500 + text.length * 120 / rate);
    });
  }

  cancel() {
    if (hasWebSpeechOutput()) window.speechSynthesis.cancel();
    this.speaking = false;
  }

  /** speechSynthesis gives no audio data, so synthesise a lively envelope. */
  level() {
    if (!this.speaking) return 0;
    const t = (performance.now() - this.t0) / 1000;
    return 0.35 + 0.25 * Math.abs(Math.sin(t * 7.3)) + 0.2 * Math.abs(Math.sin(t * 2.1 + 1));
  }
}

function pickVoice(lang: string): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  const base = lang.split('-')[0];
  const exact = voices.filter((v) => v.lang.replace('_', '-').toLowerCase() === lang.toLowerCase());
  const loose = voices.filter((v) => v.lang.toLowerCase().startsWith(base));
  // Few devices ship a Canadian voice; American is the closest match, so try it before any other English.
  const near = lang.toLowerCase() === 'en-ca' ? voices.filter((v) => v.lang.replace('_', '-').toLowerCase() === 'en-us') : [];
  const pool = exact.length ? exact : near.length ? near : loose;
  // Prefer the higher-quality "Natural"/"Google"/"Premium" voices where present.
  return pool.find((v) => /natural|google|premium|enhanced/i.test(v.name)) ?? pool[0];
}

if (hasWebSpeechOutput()) {
  // Chrome loads voices async; touching getVoices early warms the list.
  window.speechSynthesis.getVoices();
}
