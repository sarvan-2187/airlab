import basicSsl from '@vitejs/plugin-basic-ssl';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// basicSsl gives the dev server HTTPS, which the camera and WebGPU need
// when the app is opened on the phone over the LAN (`npm run dev -- --host`).
export default defineConfig({
  plugins: [react(), basicSsl()],
});
