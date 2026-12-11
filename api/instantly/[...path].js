// Vercel serverless function: proxies /api/instantly/* to https://api.instantly.ai/api/v2/*.
// This is a stateless CORS-bypass relay — it holds no API key of its own. The browser attaches
// its own Authorization header (the user's own Instantly API key, entered once into this app and
// kept in that browser's localStorage — see src/lib/apiKeyStorage.js); this function just
// forwards whatever header it received through to Instantly server-to-server, where CORS doesn't
// apply, and returns the response as-is.
//
// The [...path].js filename is what tells Vercel's routing "send any /api/instantly/* request
// here." To read back *which* sub-path was requested, this strips any leading "api"/"instantly"
// segments off req.url's pathname rather than assuming one fixed prefix string — because whether
// Vercel hands this function the full original path (/api/instantly/campaigns) or an
// already-route-stripped one (/campaigns) isn't something that could be confirmed without a live
// deployment's logs, and getting that assumption wrong silently sends every request to
// Instantly's bare API root (which 404s regardless of the API key's validity — exactly the
// symptom that showed up). This works whichever way Vercel actually behaves.
export default async function handler(req, res) {
  const incoming = new URL(req.url, 'http://placeholder')

  const segments = incoming.pathname.split('/').filter(Boolean)
  while (segments[0] === 'api' || segments[0] === 'instantly') {
    segments.shift()
  }
  const subPath = segments.join('/')

  if (!subPath) {
    res.status(500).json({
      message: `Proxy could not determine the Instantly API path from the request URL (${req.url}).`,
    })
    return
  }

  const url = new URL(`https://api.instantly.ai/api/v2/${subPath}`)
  incoming.searchParams.forEach((value, key) => {
    url.searchParams.append(key, value)
  })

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
