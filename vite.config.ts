import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // The Python backend (server.py) handles admin login and LLM calls in development.
      '/api': 'http://127.0.0.1:8787',
    },
  },
});
