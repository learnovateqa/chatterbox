import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { chatterboxApi } from './server/openaiPlugin';

export default defineConfig(({ mode }) => {
  // Load ALL env vars (no VITE_ prefix) for server-side use only — never exposed to the client bundle.
  const env = { ...process.env, ...loadEnv(mode, process.cwd(), '') };
  return {
    // Relative asset paths so the static build works at any URL (e.g. GitHub Pages /chatterbox/).
    base: './',
    plugins: [react(), chatterboxApi(env)],
  };
});
