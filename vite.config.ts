import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Where the dev server forwards API calls: API_PROXY_TARGET in .env, or set in the shell.
  const env = loadEnv(mode, process.cwd(), 'API_PROXY_')
  const apiTarget = env.API_PROXY_TARGET || 'http://localhost:4000'

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: {
      port: 5173,
      // In development, forward API calls to amnx-backend so the browser sees one origin.
      proxy: {
        '/api': apiTarget,
        '/health': apiTarget,
      },
    },
  }
})
