import type { SpeechInput, SpeechInputHandlers, SpeechOutput } from './types';
import { hasWebSpeechInput, WebSpeechInput, WebSpeechOutput } from './webSpeech';
import { OpenAITTSOutput, WhisperInput } from './openaiAudio';

export * from './types';
export { hasWebSpeechInput, hasWebSpeechOutput, setPreferredVoice, voicesFor, sayQuick } from './webSpeech';

/**
 * Pick the best available providers. OpenAI (Whisper + TTS) wins when the
 * server has OPENAI_API_KEY; otherwise the browser's Web Speech API is used.
 * Returns null input when the browser can do neither (the UI then offers typing).
 */
export function createAudio(openai: boolean, handlers: SpeechInputHandlers): { input: SpeechInput | null; output: SpeechOutput } {
  const canRecord = typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;
  const input = openai && canRecord ? new WhisperInput(handlers) : hasWebSpeechInput() ? new WebSpeechInput(handlers) : null;
  const output = openai ? new OpenAITTSOutput() : new WebSpeechOutput();
  return { input, output };
}
