import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // Three.js is a route-lazy hero scene; its 189 KB gzip payload is expected.
    chunkSizeWarningLimit: 800,
  },
});
