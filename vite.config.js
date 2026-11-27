import { fileURLToPath, URL } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';

const projectRoot = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig(({ mode }) => {
  // Read PORT from the same .env the Express server uses, so the dev proxy
  // always points at the running backend.
  const env = loadEnv(mode, projectRoot, '');
  const apiPort = env.PORT || '3000';

  return {
    root: fileURLToPath(new URL('./frontend', import.meta.url)),
    envDir: projectRoot,
    plugins: [vue()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./frontend/src', import.meta.url)),
      },
    },
    build: {
      // Express serves this folder in production (see backend/app.js).
      outDir: fileURLToPath(new URL('./dist', import.meta.url)),
      emptyOutDir: true,
    },
    server: {
      port: 5173,
      proxy: {
        '/api': `http://localhost:${apiPort}`,
      },
    },
  };
});
