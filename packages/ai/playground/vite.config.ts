import basicSsl from '@vitejs/plugin-basic-ssl';
import { defineConfig } from 'vite';

// HTTPS so WebGPU and speech work when opened on the phone over the LAN.
export default defineConfig({
  plugins: [basicSsl()],
});
