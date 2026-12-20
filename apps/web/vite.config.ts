import basicSsl from '@vitejs/plugin-basic-ssl';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// basicSsl gives the dev server HTTPS, which the camera and WebGPU need
// when the app is opened on the phone over the LAN (`npm run dev -- --host`).
export default defineConfig({
  plugins: [
    react(),
    basicSsl(),
    VitePWA({
      // main.tsx registers the worker itself, so the Android APK (which ships its files) can skip it.
      injectRegister: null,
      registerType: 'autoUpdate',
      includeAssets: ['icons/apple-touch-icon.png', 'mascots/*.webp', 'professors/*/face-*.webp'],
      manifest: {
        name: 'AirLab',
        short_name: 'AirLab',
        description: 'A physics practical instructor that runs fully on the phone.',
        lang: 'en',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#eceff4',
        theme_color: '#eceff4',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // The app shell is precached so a second visit works in airplane mode.
        // mjs: the 53 KB loader for the speech runtime, which Chrome imports by URL.
        globPatterns: ['**/*.{js,mjs,css,html,woff2,png,svg,webmanifest}'],
        // The link-preview image is for chat apps and search, not the app itself.
        globIgnores: ['og-image.png'],
        navigateFallback: '/index.html',
        cleanupOutdatedCaches: true,
        // The 27 MB LLM runtime is not precached: Basic never needs it. It is
        // cached the first time the Lite tier loads. Model files are cached by
        // the model loader itself (packages/ai), never by this worker.
        runtimeCaching: [
          {
            // Professor art for the reel: about 450 KB a language, kept once the student plays it.
            urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.includes('/professors/'),
            handler: 'CacheFirst',
            options: { cacheName: 'airlab-professors', expiration: { maxEntries: 50 } },
          },
          {
            // The speech runtime (ort-wasm, 27 MB) is left out: transformers.js keeps
            // its own copy for voice questions, so caching it here would store it twice.
            urlPattern: ({ url, sameOrigin }) =>
              sameOrigin && url.pathname.endsWith('.wasm') && !url.pathname.includes('/ort-wasm'),
            handler: 'CacheFirst',
            options: { cacheName: 'airlab-wasm', expiration: { maxEntries: 4 } },
          },
        ],
      },
    }),
  ],
});
