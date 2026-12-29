export type AudioErrorCode = 'mic-blocked' | 'no-mic' | 'unsupported' | 'network' | 'no-speech' | 'unknown';

export class AudioError extends Error {
  constructor(public code: AudioErrorCode, message: string) {
    super(message);
  }
}

export interface ListenOptions {
  lang: string; // BCP-47
  /** Auto-finish after the speaker goes quiet (hands-free). */
  autoStop: boolean;
  silenceMs: number;
}

export interface SpeechInputHandlers {
  onInterim: (text: string) => void;
  onFinal: (text: string, speakingMs: number) => void;
  onError: (err: AudioError) => void;
}

/** Speech-to-text provider. */
export interface SpeechInput {
  readonly kind: 'webspeech' | 'whisper';
  start(opts: ListenOptions): Promise<void>;
  /** Finish and emit whatever was heard. */
  stop(): void;
  /** Abort without emitting. */
  cancel(): void;
  /** 0..1 microphone level for the visualiser. */
  level(): number;
}

/** Text-to-speech provider. */
export interface SpeechOutput {
  readonly kind: 'webspeech' | 'openai' | 'gemini';
  speak(text: string, lang: string, rate: number): Promise<void>;
  cancel(): void;
  level(): number;
}

export function micErrorFrom(e: unknown): AudioError {
  const name = (e as DOMException)?.name;
  if (name === 'NotAllowedError' || name === 'SecurityError' || name === 'PermissionDeniedError')
    return new AudioError('mic-blocked', 'Microphone access is blocked.');
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return new AudioError('no-mic', 'No microphone was found.');
  return new AudioError('unknown', (e as Error)?.message || 'Could not start the microphone.');
}
