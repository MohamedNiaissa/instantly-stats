import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// Instantly's API sends no Access-Control-Allow-Origin header, so the browser
// blocks direct calls from a dev-server origin no matter how the request is
// built. Proxying same-origin through Vite's own server sidesteps that: the
// browser only ever talks to localhost, and Vite forwards to Instantly
// server-to-server, where CORS doesn't apply. See src/lib/instantlyApi.js.
const instantlyProxy = {
  '/instantly-api': {
    target: 'https://api.instantly.ai',
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/instantly-api/, '/api/v2'),
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { proxy: instantlyProxy },
  preview: { proxy: instantlyProxy },
})
