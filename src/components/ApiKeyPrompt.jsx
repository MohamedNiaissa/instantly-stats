import { useState } from 'react'
import TopBar from './TopBar'
import { LockIcon } from './icons'

export default function ApiKeyPrompt({ isDark, onToggleDark, onSubmit, error }) {
  const [value, setValue] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!value.trim()) return
    onSubmit(value)
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--surface)' }}>
      <TopBar isDark={isDark} onToggleDark={onToggleDark} />

      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <form onSubmit={handleSubmit} className="w-full max-w-sm">
          <div className="text-center space-y-2 mb-6">
            <div
              className="mx-auto w-11 h-11 rounded-full flex items-center justify-center"
              style={{ backgroundColor: 'var(--accent-wash)', color: 'var(--accent)' }}
            >
              <LockIcon />
            </div>
            <h1 className="text-lg font-semibold" style={{ color: 'var(--ink-primary)' }}>
              Connect your Instantly account
            </h1>
            <p className="text-sm" style={{ color: 'var(--ink-secondary)' }}>
              Paste your Instantly API key to load your campaigns. It's stored only in this
              browser — never sent anywhere except straight through to Instantly.
            </p>
          </div>

          <label className="block">
            <span className="sr-only">Instantly API key</span>
            <input
              type="password"
              autoComplete="off"
              autoFocus
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Instantly API key"
              className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none"
              style={{ backgroundColor: 'var(--surface-card)', borderColor: 'var(--border)', color: 'var(--ink-primary)' }}
            />
          </label>

          {error && (
            <p className="mt-2.5 text-sm" style={{ color: 'var(--status-critical)' }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={!value.trim()}
            className="mt-4 w-full rounded-lg py-2.5 text-sm font-medium cursor-pointer transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ backgroundColor: 'var(--accent)', color: '#ffffff' }}
          >
            Connect
          </button>

          <p className="mt-3 text-xs text-center" style={{ color: 'var(--ink-muted)' }}>
            Find your key under Instantly → Settings → Integrations → API Keys.
          </p>
        </form>
      </div>
    </div>
  )
}
