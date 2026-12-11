import { getStatusMeta } from '../lib/campaignStatus'

const DOT_COLOR = {
  good: 'var(--status-good)',
  warning: 'var(--status-warning)',
  serious: 'var(--status-serious)',
  critical: 'var(--status-critical)',
  accent: 'var(--accent)',
  muted: 'var(--ink-muted)',
}

export default function StatusBadge({ statusCode }) {
  const meta = getStatusMeta(statusCode)
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium whitespace-nowrap"
      style={{ borderColor: 'var(--border)', color: 'var(--ink-secondary)' }}
    >
      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: DOT_COLOR[meta.color] }} />
      {meta.label}
    </span>
  )
}
