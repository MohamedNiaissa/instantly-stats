import { useCallback, useState } from 'react'
import { clearStoredApiKey, getStoredApiKey, setStoredApiKey } from '../lib/apiKeyStorage'

export function useApiKey() {
  const [apiKey, setApiKey] = useState(() => getStoredApiKey())

  const saveApiKey = useCallback((key) => {
    const trimmed = key.trim()
    if (!trimmed) return
    setStoredApiKey(trimmed)
    setApiKey(trimmed)
  }, [])

  const clearApiKey = useCallback(() => {
    clearStoredApiKey()
    setApiKey(null)
  }, [])

  return { apiKey, saveApiKey, clearApiKey }
}
