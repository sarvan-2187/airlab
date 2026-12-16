import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import { App } from './App';
import { isNativeApp } from './state/platform';
import './index.css';

// The service worker caches the app so a second visit works offline.
// Skipped in dev (no worker is built) and inside the Android app.
if (import.meta.env.PROD && !isNativeApp()) registerSW({ immediate: true });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
