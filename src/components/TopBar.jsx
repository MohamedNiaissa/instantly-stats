import { KeyIcon, MoonIcon, SunIcon } from './icons'

export default function TopBar({ isDark, onToggleDark, onDisconnect }) {
  return (
    <header className="sticky top-0 z-30 border-b backdrop-blur" style={{ backgroundColor: 'color-mix(in srgb, var(--surface) 90%, transparent)', borderColor: 'var(--border)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold text-white"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            I
          </div>
          <span className="font-semibold" style={{ color: 'var(--ink-primary)' }}>
            Campaign Dashboard
          </span>
        </div>

        <div className="flex items-center gap-1">
          {onDisconnect && (
            <button
              type="button"
              onClick={onDisconnect}
              aria-label="Change API key"
              title="Change API key"
              className="rounded-full p-2 transition-colors cursor-pointer"
              style={{ color: 'var(--ink-secondary)' }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--gridline)')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <KeyIcon />
            </button>
          )}

          <button
            type="button"
            onClick={onToggleDark}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="rounded-full p-2 transition-colors cursor-pointer"
            style={{ color: 'var(--ink-secondary)' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--gridline)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            {isDark ? <SunIcon /> : <MoonIcon />}
          </button>
        </div>
      </div>
    </header>
  )
}
