// Vercel serverless function: proxies /api/instantly/* to https://api.instantly.ai/api/v2/*.
// This is a stateless CORS-bypass relay — it holds no API key of its own. The browser attaches
// its own Authorization header (the user's own Instantly API key, entered once into this app and
// kept in that browser's localStorage — see src/lib/apiKeyStorage.js); this function just
// forwards whatever header it received through to Instantly server-to-server, where CORS doesn't
// apply, and returns the response as-is. No Authorization header (or an invalid one) simply gets
// a 401 straight from Instantly, which the client already handles — bounces back to the
// "enter your API key" screen.
export default async function handler(req, res) {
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

  const authHeader = req.headers['authorization']

  let upstream
  try {
    upstream = await fetch(url.toString(), {
      method: req.method,
      headers: authHeader ? { Authorization: authHeader } : {},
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
