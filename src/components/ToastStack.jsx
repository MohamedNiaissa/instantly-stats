export default function ToastStack({ toasts, onDismiss }) {
  if (toasts.length === 0) return null
  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 w-[calc(100%-2rem)] max-w-sm">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="alert"
          className="rounded-lg border shadow-lg px-4 py-3 text-sm flex items-start gap-2.5"
          style={{ backgroundColor: 'var(--surface-card)', borderColor: 'var(--border)', color: 'var(--ink-primary)' }}
        >
          <span className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: 'var(--status-critical)' }} />
          <span className="flex-1" style={{ color: 'var(--ink-secondary)' }}>
            {t.message}
          </span>
          <button
            type="button"
            onClick={() => onDismiss(t.id)}
            aria-label="Dismiss"
            className="shrink-0 leading-none text-base cursor-pointer"
            style={{ color: 'var(--ink-muted)' }}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  )
}
