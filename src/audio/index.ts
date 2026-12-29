import type { SpeechInput, SpeechInputHandlers, SpeechOutput } from './types';
import { hasWebSpeechInput, WebSpeechInput, WebSpeechOutput } from './webSpeech';
import { OpenAITTSOutput, WhisperInput } from './openaiAudio';
import { geminiSpeech } from './geminiAudio';
import { keyStore } from '../ai/openaiClient';

export * from './types';
export { GEMINI_VOICES, geminiVoice, setGeminiVoice, geminiVoiceResting } from './geminiAudio';
export { hasWebSpeechInput, hasWebSpeechOutput, setPreferredVoice, voicesFor, sayQuick } from './webSpeech';

/**
 * Pick the best available providers. OpenAI (Whisper + TTS) wins when the
 * server has OPENAI_API_KEY; otherwise the browser's Web Speech API is used.
 * Returns null input when the browser can do neither (the UI then offers typing).
 */
export function createAudio(openai: boolean, handlers: SpeechInputHandlers): { input: SpeechInput | null; output: SpeechOutput } {
  const canRecord = typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;
  const input = openai && canRecord ? new WhisperInput(handlers) : hasWebSpeechInput() ? new WebSpeechInput(handlers) : null;
  // OpenAI voice if paid; otherwise Google's free natural voice when a Google key is saved; else the device voice.
  const output = openai
    ? new OpenAITTSOutput()
    : keyStore.provider() === 'gemini'
      ? new OpenAITTSOutput(geminiSpeech, 'gemini')
      : new WebSpeechOutput();
  return { input, output };
}
