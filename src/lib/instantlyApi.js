// Instantly's API returns no Access-Control-Allow-Origin header, so a direct
// browser request to https://api.instantly.ai is blocked by CORS before it
// even reaches the network — no request header or fetch option changes that.
// In dev/preview this goes through the same-origin Vite proxy configured in
// vite.config.js, which forwards to Instantly server-to-server. There is no
// such proxy in a static production build — see the README's CORS section.
const BASE_URL = '/instantly-api'

/** Thrown when VITE_INSTANTLY_API_KEY is missing or blank. */
export class ApiKeyMissingError extends Error {
  constructor() {
    super('API key not configured — add VITE_INSTANTLY_API_KEY in your environment variables')
    this.name = 'ApiKeyMissingError'
  }
}

/** Thrown when the API itself rejects the key (401). */
export class ApiAuthError extends Error {
  constructor() {
    super('API key not configured — add VITE_INSTANTLY_API_KEY in your environment variables')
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

function getApiKey() {
  return import.meta.env.VITE_INSTANTLY_API_KEY
}

export function hasApiKey() {
  const key = getApiKey()
  return typeof key === 'string' && key.trim().length > 0
}

async function apiFetch(path, { params } = {}) {
  if (!hasApiKey()) throw new ApiKeyMissingError()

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
    response = await fetch(url.toString(), {
      headers: {
        Authorization: `Bearer ${getApiKey()}`,
      },
    })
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

