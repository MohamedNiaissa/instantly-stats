import { STATUS_FILTERS } from '../lib/campaignStatus'

export default function FilterPills({ active, onChange, counts }) {
  return (
    <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter campaigns by status">
      {STATUS_FILTERS.map((f) => {
        const isActive = active === f.key
        return (
          <button
            key={f.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(f.key)}
            className="rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors cursor-pointer"
            style={
              isActive
                ? { backgroundColor: 'var(--accent)', borderColor: 'var(--accent)', color: '#ffffff' }
                : { backgroundColor: 'var(--surface-card)', borderColor: 'var(--border)', color: 'var(--ink-secondary)' }
            }
          >
            {f.label}
            {typeof counts?.[f.key] === 'number' && (
              <span className="ml-1.5 opacity-75 tabular-nums">{counts[f.key]}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}
