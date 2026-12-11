import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// Instantly's API sends no Access-Control-Allow-Origin header, so the browser blocks a direct
// fetch() to https://api.instantly.ai no matter how the request is built. This proxies
// same-origin requests at /api/instantly/* through to Instantly server-to-server (where CORS
// doesn't apply) — a stateless relay with no secret of its own; the browser attaches its own
// Authorization header (the user's own API key, entered once and kept in localStorage — see
// src/lib/apiKeyStorage.js) and this proxy just forwards it through unchanged, same as the
// Vercel function at api/instantly/[...path].js does in production. See src/lib/instantlyApi.js.
const instantlyProxy = {
  '/api/instantly': {
    target: 'https://api.instantly.ai',
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/api\/instantly/, '/api/v2'),
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { proxy: instantlyProxy },
  preview: { proxy: instantlyProxy },
})
