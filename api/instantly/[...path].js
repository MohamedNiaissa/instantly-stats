// Vercel serverless function: proxies /api/instantly/* to https://api.instantly.ai/api/v2/*.
// This is a stateless CORS-bypass relay — it holds no API key of its own. The browser attaches
// its own Authorization header (the user's own Instantly API key, entered once into this app and
// kept in that browser's localStorage — see src/lib/apiKeyStorage.js); this function just
// forwards whatever header it received through to Instantly server-to-server, where CORS doesn't
// apply, and returns the response as-is. No Authorization header (or an invalid one) simply gets
// a 401 straight from Instantly, which the client already handles — bounces back to the
// "enter your API key" screen.
//
// The [...path].js filename is what tells Vercel's routing "send any /api/instantly/* request
// here" — but to read back *which* sub-path was requested, this parses req.url directly rather
// than trusting req.query.path (the dynamic-route-segments-as-query-params convention), since
// that depends on request-parsing details of this exact runtime/project setup that are hard to
// verify from outside a live deployment. Parsing the raw URL has no such dependency.
export default async function handler(req, res) {
  const incoming = new URL(req.url, 'http://placeholder')
  const prefix = '/api/instantly/'
  const subPath = incoming.pathname.startsWith(prefix) ? incoming.pathname.slice(prefix.length) : ''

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
