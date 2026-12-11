import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

// Instantly's API sends no Access-Control-Allow-Origin header, so the browser blocks a direct
// fetch() to https://api.instantly.ai no matter how the request is built. Locally, this proxies
// same-origin requests at /api/instantly/* through to Instantly server-to-server (where CORS
// doesn't apply), attaching the Authorization header itself from INSTANTLY_API_KEY — a plain
// server-only env var, not VITE_-prefixed, so Vite never bundles it into client JS. In
// production this same path is served by the Vercel function at api/instantly/[...path].js,
// which does the exact same thing. See src/lib/instantlyApi.js and the README.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiKey = env.INSTANTLY_API_KEY || ''

  const instantlyProxy = {
    '/api/instantly': {
      target: 'https://api.instantly.ai',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api\/instantly/, '/api/v2'),
      configure: (proxy) => {
        proxy.on('proxyReq', (proxyReq) => {
          if (apiKey) proxyReq.setHeader('Authorization', `Bearer ${apiKey}`)
        })
      },
    },
  }

  return {
    plugins: [react(), tailwindcss()],
    server: { proxy: instantlyProxy },
    preview: { proxy: instantlyProxy },
  }
})
