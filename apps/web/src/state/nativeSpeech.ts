import { registerPlugin } from '@capacitor/core';
import { setNativeSpeech } from '@airlab/ai';
import type { NativeSpeech } from '@airlab/ai';
import { isNativeApp } from './platform';

/**
 * Inside the Android app the WebView has no browser speech, so the professors
 * speak through Android's own TextToSpeech (AirlabSpeechPlugin.java). On the
 * web this does nothing and the browser's voices are used.
 */
export function connectNativeSpeech(): void {
  if (!isNativeApp()) return;
  setNativeSpeech(registerPlugin<NativeSpeech>('AirlabSpeech'));
}
