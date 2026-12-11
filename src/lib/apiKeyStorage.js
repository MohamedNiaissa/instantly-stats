// The user's own Instantly API key, kept only in this browser — never bundled into the app,
// never sent anywhere but straight through to Instantly (see api/instantly/[...path].js, which
// holds no key of its own and just forwards whatever Authorization header the browser sends).
const STORAGE_KEY = 'instantly-dashboard-api-key'

export function getStoredApiKey() {
  try {
    return localStorage.getItem(STORAGE_KEY) || null
  } catch {
    return null // localStorage unavailable (private mode, disabled storage, etc.)
  }
}

export function setStoredApiKey(key) {
  try {
    localStorage.setItem(STORAGE_KEY, key)
  } catch {
    // ignore — nothing we can do if storage is unavailable
  }
}

export function clearStoredApiKey() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}
