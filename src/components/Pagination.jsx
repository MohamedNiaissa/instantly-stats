import { ChevronLeftIcon, ChevronRightIcon } from './icons'

function pageList(current, total) {
  // Always show first, last, current, and current's neighbors; collapse the rest into gaps.
  const pages = new Set([1, total, current, current - 1, current + 1])
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b)

  const result = []
  let prev
  for (const p of sorted) {
    if (prev != null && p - prev > 1) result.push('…')
    result.push(p)
    prev = p
  }
  return result
}

export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null

  return (
    <nav className="mt-6 flex items-center justify-center gap-1.5" aria-label="Campaign pages">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        aria-label="Previous page"
        className="rounded-full p-2 transition-colors disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
        style={{ color: 'var(--ink-secondary)' }}
        onMouseEnter={(e) => page !== 1 && (e.currentTarget.style.backgroundColor = 'var(--gridline)')}
        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
      >
        <ChevronLeftIcon />
      </button>

      {pageList(page, totalPages).map((p, i) =>
        p === '…' ? (
          <span key={`gap-${i}`} className="px-1.5 text-sm" style={{ color: 'var(--ink-muted)' }}>
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onChange(p)}
            aria-current={p === page ? 'page' : undefined}
            className="min-w-[2rem] rounded-full px-2.5 py-1.5 text-sm font-medium transition-colors cursor-pointer"
            style={
              p === page
                ? { backgroundColor: 'var(--accent)', color: '#ffffff' }
                : { color: 'var(--ink-secondary)' }
            }
            onMouseEnter={(e) => p !== page && (e.currentTarget.style.backgroundColor = 'var(--gridline)')}
            onMouseLeave={(e) => p !== page && (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            {p}
          </button>
        ),
      )}

      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page === totalPages}
        aria-label="Next page"
        className="rounded-full p-2 transition-colors disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
        style={{ color: 'var(--ink-secondary)' }}
        onMouseEnter={(e) => page !== totalPages && (e.currentTarget.style.backgroundColor = 'var(--gridline)')}
        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
      >
        <ChevronRightIcon />
      </button>
    </nav>
  )
}
