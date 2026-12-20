import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import { App } from './App';
import { connectNativeSpeech } from './state/nativeSpeech';
import { isNativeApp } from './state/platform';
import { applyTheme, loadTheme } from './state/theme';
import './index.css';
import './ui.css';
import './graph.css';
import './exp.css';
import './ask.css';

// The service worker caches the app so a second visit works offline.
// Skipped in dev (no worker is built) and inside the Android app.
if (import.meta.env.PROD && !isNativeApp()) registerSW({ immediate: true });

// In the Android app, speech goes through the phone's own engine.
connectNativeSpeech();

// Before the first paint, so a dark-theme student never sees a white flash.
applyTheme(loadTheme());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
