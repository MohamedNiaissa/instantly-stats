// Vercel serverless function: proxies /api/instantly/* to https://api.instantly.ai/api/v2/*,
// attaching the Authorization header itself from a server-only env var. Nothing about the API
// key ever reaches the client — the browser only ever talks to this same-origin path, which
// sidesteps Instantly's missing CORS headers the same way the local Vite dev proxy does (see
// vite.config.js). Set INSTANTLY_API_KEY (no VITE_ prefix) in the Vercel project's environment
// variables — not VITE_INSTANTLY_API_KEY, which would get bundled into the shipped JS instead.
export default async function handler(req, res) {
  const apiKey = process.env.INSTANTLY_API_KEY

  if (!apiKey) {
    res.status(401).json({
      message: "INSTANTLY_API_KEY is not set in this deployment's environment variables.",
    })
    return
  }

  const segments = Array.isArray(req.query.path) ? req.query.path : [req.query.path].filter(Boolean)
  const url = new URL(`https://api.instantly.ai/api/v2/${segments.join('/')}`)

  for (const [key, value] of Object.entries(req.query)) {
    if (key === 'path') continue
    if (Array.isArray(value)) {
      value.forEach((v) => url.searchParams.append(key, v))
    } else {
      url.searchParams.set(key, value)
    }
  }

  let upstream
  try {
    upstream = await fetch(url.toString(), {
      method: req.method,
      headers: { Authorization: `Bearer ${apiKey}` },
    })
  } catch (err) {
    res.status(502).json({ message: `Could not reach the Instantly API: ${err.message}` })
    return
  }

  const body = await upstream.text()
  res.status(upstream.status)
  res.setHeader('Content-Type', upstream.headers.get('content-type') || 'application/json')
  res.send(body)
}
