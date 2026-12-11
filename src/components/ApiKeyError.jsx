import { AlertIcon } from './icons'

export default function ApiKeyError({ message }) {
  return (
    <div className="min-h-screen flex items-center justify-center px-6" style={{ backgroundColor: 'var(--surface)' }}>
      <div className="max-w-md text-center space-y-4">
        <div
          className="mx-auto w-12 h-12 rounded-full flex items-center justify-center"
          style={{ backgroundColor: 'color-mix(in srgb, var(--status-critical) 15%, transparent)', color: 'var(--status-critical)' }}
        >
          <AlertIcon />
        </div>
        <h1 className="text-lg font-semibold" style={{ color: 'var(--ink-primary)' }}>
          Can't connect to Instantly
        </h1>
        <p className="text-sm" style={{ color: 'var(--ink-secondary)' }}>
          {message}
        </p>
      </div>
    </div>
  )
}
