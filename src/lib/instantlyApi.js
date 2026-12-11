// Instantly's API returns no Access-Control-Allow-Origin header, so a direct browser request to
// https://api.instantly.ai is blocked by CORS before it even reaches the network — no request
// header or fetch option changes that. This app never calls that domain directly: it calls
// /api/instantly/* on its own origin, which a server-side proxy forwards to Instantly, attaching
// the Authorization header itself from a server-only INSTANTLY_API_KEY env var (not VITE_-
// prefixed, so it's never bundled into this client code). Locally that proxy is Vite's dev/
// preview server (vite.config.js); in production it's the Vercel function at
// api/instantly/[...path].js. The client here never sees or sends the key at all.
const BASE_URL = '/api/instantly'

/** Thrown when the proxy can't authenticate with Instantly — missing or invalid API key. */
export class ApiAuthError extends Error {
  constructor() {
    super("Can't authenticate with Instantly — check that INSTANTLY_API_KEY is set correctly in this deployment's environment variables")
    this.name = 'ApiAuthError'
  }
}

/** Any other non-2xx response or network failure. */
export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function apiFetch(path, { params } = {}) {
  const url = new URL(BASE_URL + path, window.location.origin)
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null || value === '') continue
      if (Array.isArray(value)) {
        for (const v of value) url.searchParams.append(key, v)
      } else {
        url.searchParams.set(key, String(value))
      }
    }
  }

  let response
  try {
    response = await fetch(url.toString())
  } catch (err) {
    throw new ApiError(`Network error reaching the Instantly API: ${err.message}`, 0)
  }

  if (response.status === 401) {
    throw new ApiAuthError()
  }

  if (!response.ok) {
    let message = `Instantly API error (${response.status})`
    try {
      const body = await response.json()
      if (body?.message) message = body.message
    } catch {
      // response had no JSON body — keep the generic message
    }
    throw new ApiError(message, response.status)
  }

  return response.json()
}

/** Fetches every campaign, following cursor pagination (starting_after / next_starting_after). */
export async function fetchAllCampaigns() {
  const items = []
  let startingAfter
  do {
    const page = await apiFetch('/campaigns', {
      params: { limit: 100, starting_after: startingAfter },
    })
    items.push(...(page?.items || []))
    startingAfter = page?.next_starting_after || undefined
  } while (startingAfter)
  return items
}

/** Aggregate analytics for every campaign in one call. */
export async function fetchCampaignsAnalytics() {
  const data = await apiFetch('/campaigns/analytics')
  return Array.isArray(data) ? data : []
}
