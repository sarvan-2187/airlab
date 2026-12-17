import type { CapacitorConfig } from '@capacitor/cli';

// The Android app wraps the same Vite build. It serves the files from
// https://localhost inside the WebView, a secure context, so the camera
// and WebGPU checks run the same way as on the web.
const config: CapacitorConfig = {
  appId: 'com.weloveiqoo.airlab',
  appName: 'AirLab',
  webDir: 'dist',
  android: { allowMixedContent: false },
};

export default config;
