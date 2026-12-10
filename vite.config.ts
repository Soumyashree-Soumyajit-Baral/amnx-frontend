import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'

// Where the dev server forwards API calls. Override with API_PROXY_TARGET=http://localhost:4100
const apiTarget = process.env.API_PROXY_TARGET ?? 'http://localhost:4000'

// https://vite.dev/config/
export default defineConfig({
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
})
