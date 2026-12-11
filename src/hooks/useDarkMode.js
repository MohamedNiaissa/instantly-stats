import { useEffect, useState } from 'react'

const STORAGE_KEY = 'instantly-dashboard-theme'

function readStoredPreference() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'light') return false
    if (stored === 'dark') return true
  } catch {
    // localStorage unavailable (e.g. private mode) — fall through to default
  }
  return true // default to dark mode
}

export function useDarkMode() {
  const [isDark, setIsDark] = useState(readStoredPreference)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
    try {
      localStorage.setItem(STORAGE_KEY, isDark ? 'dark' : 'light')
    } catch {
      // ignore — persistence is a nice-to-have
    }
  }, [isDark])

  return [isDark, setIsDark]
}
